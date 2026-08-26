const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { setGlobalOptions } = require('firebase-functions/v2');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

initializeApp();
setGlobalOptions({ region: 'asia-southeast1', maxInstances: 10, timeoutSeconds: 30 });
const db = getFirestore();

const now = () => FieldValue.serverTimestamp();
const cleanText = (v, max = 180) => String(v ?? '').trim().slice(0, max);
const finite = v => Number.isFinite(Number(v));
const slug = s => cleanText(s, 100).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

async function requireUser(request) {
  if (!request.auth?.uid) throw new HttpsError('unauthenticated', 'Please sign in.');
  const snap = await db.doc(`users/${request.auth.uid}`).get();
  if (!snap.exists || snap.data().active === false) throw new HttpsError('permission-denied', 'Account is unavailable.');
  return { uid: request.auth.uid, ...snap.data() };
}
async function requireAdmin(request) {
  const user = await requireUser(request);
  if (user.role !== 'admin') throw new HttpsError('permission-denied', 'Administrator access required.');
  return user;
}
function validateVariants(variants) {
  if (!Array.isArray(variants) || variants.length < 1 || variants.length > 12) throw new HttpsError('invalid-argument', 'A product needs 1–12 variants.');
  const mapped = variants.map((v, index) => {
    const name = cleanText(v.name, 50);
    const price = Number(v.price);
    const stock = Math.trunc(Number(v.stock));
    if (!name || !finite(price) || price <= 0 || !Number.isInteger(stock) || stock < 0) throw new HttpsError('invalid-argument', `Variant ${index + 1} has invalid price or stock.`);
    return { id: slug(cleanText(v.id, 70) || name), name, price: Math.round(price * 100) / 100, stock, expirationDate: cleanText(v.expirationDate, 10) || null };
  });
  if (new Set(mapped.map(v => v.id)).size !== mapped.length) throw new HttpsError('invalid-argument', 'Variant names/ids must be unique within a product.');
  return mapped;
}

exports.placeOrder = onCall(async request => {
  const user = await requireUser(request);
  if (user.role !== 'customer') throw new HttpsError('permission-denied', 'Customer account required.');
  const cartRef = db.doc(`carts/${user.uid}`);
  const settingsRef = db.doc('settings/store');
  const userRef = db.doc(`users/${user.uid}`);
  const orderRef = db.collection('orders').doc();

  return db.runTransaction(async tx => {
    const [cartSnap, settingsSnap, userSnap] = await Promise.all([
      tx.get(cartRef),
      tx.get(settingsRef),
      tx.get(userRef)
    ]);
    const cart = cartSnap.data()?.items || [];
    const settings = settingsSnap.data() || {};
    const profile = userSnap.data() || {};
    if (settings.orderingEnabled === false) throw new HttpsError('failed-precondition', 'Ordering is temporarily disabled.');
    if (!Array.isArray(cart) || cart.length < 1 || cart.length > 40) throw new HttpsError('failed-precondition', 'Your cart is empty or too large.');
    if (!profile.address?.recipientName || !profile.address?.phone || !profile.address?.houseNumber || !profile.address?.street || !profile.address?.barangay || !profile.address?.city || !profile.address?.province) throw new HttpsError('failed-precondition', 'Complete a delivery address first.');

    const requested = [];
    let itemCount = 0;
    for (const item of cart) {
      const productId = cleanText(item.productId, 100);
      const variantId = cleanText(item.variantId, 70);
      const quantity = Math.trunc(Number(item.quantity));
      if (!productId || productId !== slug(productId) || !variantId || variantId !== slug(variantId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 25) {
        throw new HttpsError('invalid-argument', 'Cart contains an invalid item.');
      }
      requested.push({ productId, variantId, quantity });
      itemCount += quantity;
    }
    if (itemCount > 100) throw new HttpsError('failed-precondition', 'The order contains too many items.');

    const grouped = new Map();
    for (const req of requested) {
      if (!grouped.has(req.productId)) grouped.set(req.productId, []);
      grouped.get(req.productId).push(req);
    }

    const promoEligible = Boolean(settings.promoEnabled) && itemCount >= Number(settings.promoMinItems || 10);
    const promoProductId = cleanText(settings.promoProductId, 100);
    const promoVariantId = cleanText(settings.promoVariantId, 70);

    const productSnaps = new Map();
    const productIdsToRead = new Set(grouped.keys());
    if (promoEligible && promoProductId) productIdsToRead.add(promoProductId);
    for (const productId of productIdsToRead) {
      productSnaps.set(productId, await tx.get(db.doc(`products/${productId}`)));
    }

    let subtotal = 0;
    const lines = [];
    const updates = new Map();

    for (const [productId, requests] of grouped) {
      const snap = productSnaps.get(productId);
      if (!snap?.exists || snap.data().active === false) throw new HttpsError('failed-precondition', 'A cart item is no longer available.');
      const product = snap.data();
      const variants = (Array.isArray(product.variants) ? product.variants : []).map(v => ({ ...v }));
      const movements = [];

      for (const req of requests) {
        const vi = variants.findIndex(v => v.id === req.variantId);
        if (vi < 0) throw new HttpsError('failed-precondition', `${product.name} variant is unavailable.`);
        const variant = variants[vi];
        if (Number(variant.stock) < req.quantity) throw new HttpsError('resource-exhausted', `${product.name} (${variant.name}) has only ${variant.stock} left.`);
        const unitPrice = Number(variant.price);
        if (!finite(unitPrice) || unitPrice < 0) throw new HttpsError('failed-precondition', 'Product pricing is invalid.');
        variant.stock = Number(variant.stock) - req.quantity;
        const lineTotal = Math.round(unitPrice * req.quantity * 100) / 100;
        lines.push({
          productId: snap.id,
          productName: cleanText(product.name),
          category: cleanText(product.category),
          variantId: variant.id,
          variantName: cleanText(variant.name),
          quantity: req.quantity,
          unitPrice,
          lineTotal
        });
        subtotal += lineTotal;
        movements.push({ variantId: variant.id, quantity: -req.quantity, type: 'sale', reason: 'Customer order' });
      }
      updates.set(productId, { ref: snap.ref, variants, movements });
    }

    let promotion = null;
    if (promoEligible) {
      promotion = {
        label: cleanText(settings.promoLabel || 'Free item'),
        productId: promoProductId,
        productName: cleanText(settings.promoProductName),
        variantId: promoVariantId,
        variantName: cleanText(settings.promoVariantName),
        value: 0
      };

      if (promoProductId && promoVariantId) {
        const promoSnap = productSnaps.get(promoProductId);
        if (!promoSnap?.exists || promoSnap.data().active === false) {
          throw new HttpsError('failed-precondition', 'The promotional item is temporarily unavailable.');
        }
        let update = updates.get(promoProductId);
        if (!update) {
          update = {
            ref: promoSnap.ref,
            variants: (promoSnap.data().variants || []).map(v => ({ ...v })),
            movements: []
          };
          updates.set(promoProductId, update);
        }
        const vi = update.variants.findIndex(v => v.id === promoVariantId);
        if (vi < 0 || Number(update.variants[vi].stock) < 1) {
          throw new HttpsError('resource-exhausted', 'The free promotional item is out of stock.');
        }
        const promoVariant = update.variants[vi];
        promoVariant.stock = Number(promoVariant.stock) - 1;
        promotion.value = Number(promoVariant.price || 0);
        promotion.productName = cleanText(promoSnap.data().name || promotion.productName);
        promotion.variantName = cleanText(promoVariant.name || promotion.variantName);
        update.movements.push({ variantId: promoVariantId, quantity: -1, type: 'promotion', reason: 'Free-item promotion' });
      }
    }

    const shippingFee = Math.max(0, Number(settings.shippingFee || 0));
    subtotal = Math.round(subtotal * 100) / 100;
    const total = Math.round((subtotal + shippingFee) * 100) / 100;
    const order = {
      orderId: orderRef.id,
      userId: user.uid,
      customerName: cleanText(profile.name),
      email: cleanText(profile.email),
      address: profile.address,
      items: lines,
      promotion,
      subtotal,
      shippingFee,
      total,
      status: 'Pending',
      rating: 0,
      createdAt: now(),
      updatedAt: now()
    };

    for (const [productId, update] of updates) {
      tx.update(update.ref, { variants: update.variants, updatedAt: now() });
      for (const movement of update.movements) {
        tx.set(db.collection('inventoryLogs').doc(), {
          productId,
          variantId: movement.variantId,
          type: movement.type,
          quantity: movement.quantity,
          reason: movement.reason,
          orderId: orderRef.id,
          createdAt: now(),
          createdBy: user.uid
        });
      }
    }

    tx.set(orderRef, order);
    tx.set(cartRef, { userId: user.uid, items: [], updatedAt: now() }, { merge: true });
    tx.set(db.collection('notifications').doc(), {
      userId: user.uid,
      title: 'Order received',
      message: `Order ${orderRef.id} is pending confirmation.`,
      read: false,
      createdAt: now()
    });

    return {
      ...order,
      id: orderRef.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  });
});

exports.adminUpdateOrderStatus = onCall(async request => {
  const admin = await requireAdmin(request);
  const orderId = cleanText(request.data?.orderId, 120);
  const next = cleanText(request.data?.status, 40);
  const transitions = {
    Pending: ['Preparing', 'Cancelled'],
    Preparing: ['Out for Delivery', 'Cancelled'],
    'Out for Delivery': ['Completed'],
    Completed: [],
    Received: [],
    Cancelled: []
  };
  if (!orderId || !next) throw new HttpsError('invalid-argument', 'Order and status are required.');
  const ref = db.doc(`orders/${orderId}`);

  return db.runTransaction(async tx => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpsError('not-found', 'Order not found.');
    const order = snap.data();
    if (!(transitions[order.status] || []).includes(next)) {
      throw new HttpsError('failed-precondition', `Cannot move ${order.status} to ${next}.`);
    }

    const productDocs = new Map();
    if (next === 'Cancelled') {
      const restoreLines = [...(order.items || [])];
      if (order.promotion?.productId && order.promotion?.variantId) {
        restoreLines.push({
          productId: order.promotion.productId,
          variantId: order.promotion.variantId,
          quantity: 1,
          promotion: true
        });
      }
      const uniqueIds = [...new Set(restoreLines.map(i => cleanText(i.productId, 100)).filter(Boolean))];
      for (const productId of uniqueIds) {
        productDocs.set(productId, await tx.get(db.doc(`products/${productId}`)));
      }

      const grouped = new Map();
      for (const line of restoreLines) {
        if (!grouped.has(line.productId)) grouped.set(line.productId, []);
        grouped.get(line.productId).push(line);
      }
      for (const [productId, lines] of grouped) {
        const productSnap = productDocs.get(productId);
        if (!productSnap?.exists) continue;
        const variants = (productSnap.data().variants || []).map(v => ({ ...v }));
        for (const line of lines) {
          const vi = variants.findIndex(v => v.id === line.variantId);
          if (vi < 0) continue;
          const qty = Math.max(1, Math.trunc(Number(line.quantity || 1)));
          variants[vi].stock = Number(variants[vi].stock || 0) + qty;
          tx.set(db.collection('inventoryLogs').doc(), {
            productId,
            variantId: line.variantId,
            type: 'cancellation',
            quantity: qty,
            reason: line.promotion ? 'Cancelled promotional item' : 'Order cancelled',
            orderId,
            createdAt: now(),
            createdBy: admin.uid
          });
        }
        tx.update(productSnap.ref, { variants, updatedAt: now() });
      }
    }

    tx.update(ref, { status: next, updatedAt: now(), updatedBy: admin.uid });
    tx.set(db.collection('notifications').doc(), {
      userId: order.userId,
      title: 'Order updated',
      message: `Your order is now ${next}.`,
      read: false,
      createdAt: now()
    });

    return { id: orderId, ...order, status: next, updatedAt: new Date().toISOString() };
  });
});

exports.markOrderReceived = onCall(async request => {
  const user = await requireUser(request); const orderId = cleanText(request.data?.orderId,120); const ref=db.doc(`orders/${orderId}`);
  return db.runTransaction(async tx=>{ const snap=await tx.get(ref); if(!snap.exists)throw new HttpsError('not-found','Order not found.'); const order=snap.data(); if(order.userId!==user.uid)throw new HttpsError('permission-denied','This is not your order.'); if(order.status!=='Completed')throw new HttpsError('failed-precondition','Order is not ready to receive.'); tx.update(ref,{status:'Received',updatedAt:now()}); return{id:orderId,...order,status:'Received',updatedAt:new Date().toISOString()}; });
});

exports.submitReview = onCall(async request => {
  const user=await requireUser(request); const orderId=cleanText(request.data?.orderId,120); const rating=Math.trunc(Number(request.data?.rating)); const comment=cleanText(request.data?.comment,600);
  if(rating<1||rating>5)throw new HttpsError('invalid-argument','Rating must be 1–5.'); const orderRef=db.doc(`orders/${orderId}`); const reviewRef=db.doc(`reviews/${orderId}`);
  return db.runTransaction(async tx=>{const [orderSnap,reviewSnap]=await Promise.all([tx.get(orderRef),tx.get(reviewRef)]);if(!orderSnap.exists)throw new HttpsError('not-found','Order not found.');const order=orderSnap.data();if(order.userId!==user.uid||order.status!=='Received')throw new HttpsError('failed-precondition','Only received orders can be reviewed.');if(reviewSnap.exists||Number(order.rating)>0)throw new HttpsError('already-exists','This order has already been reviewed.');const review={orderId,userId:user.uid,rating,comment,createdAt:now()};tx.set(reviewRef,review);tx.update(orderRef,{rating,updatedAt:now()});return{id:orderId,...review,createdAt:new Date().toISOString()};});
});

exports.adminUpsertProduct = onCall(async request => {
  const admin=await requireAdmin(request); const input=request.data?.product||{}; const name=cleanText(input.name,100); const category=cleanText(input.category,50); const allowed=['Coffee','Non-Coffee','Secret Menu','Pastries','Takoyaki','Ramen'];
  if(!name||!allowed.includes(category))throw new HttpsError('invalid-argument','Valid name and category are required.'); const variants=validateVariants(input.variants); const id=slug(cleanText(input.id,100)||`${category}-${name}`); const ref=db.doc(`products/${id}`); const existing=await ref.get();
  const record={name,category,description:cleanText(input.description,280),active:input.active!==false,variants,updatedAt:now(),updatedBy:admin.uid}; if(!existing.exists)record.createdAt=now(); await ref.set(record,{merge:true}); return{id,...record,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
});

exports.adminArchiveProduct = onCall(async request => { const admin=await requireAdmin(request); const productId=cleanText(request.data?.productId,100); if(!productId)throw new HttpsError('invalid-argument','Product is required.'); await db.doc(`products/${productId}`).set({active:false,updatedAt:now(),updatedBy:admin.uid},{merge:true}); return{ok:true}; });

exports.adminUpdateSettings = onCall(async request => {
  await requireAdmin(request); const p=request.data?.patch||{}; const allowed={};
  if('storeName'in p)allowed.storeName=cleanText(p.storeName,100);
  if('shippingFee'in p){const v=Number(p.shippingFee);if(!finite(v)||v<0||v>10000)throw new HttpsError('invalid-argument','Delivery fee is invalid.');allowed.shippingFee=Math.round(v*100)/100;}
  for(const k of ['orderingEnabled','promoEnabled'])if(k in p)allowed[k]=Boolean(p[k]);
  if('promoMinItems'in p){const v=Math.trunc(Number(p.promoMinItems));if(v<1||v>100)throw new HttpsError('invalid-argument','Promotion minimum is invalid.');allowed.promoMinItems=v;}
  for(const k of ['promoProductName','promoVariantName','promoLabel'])if(k in p)allowed[k]=cleanText(p[k],160);
  for(const k of ['promoProductId','promoVariantId'])if(k in p)allowed[k]=p[k]?slug(p[k]):'';
  allowed.updatedAt=now(); await db.doc('settings/store').set(allowed,{merge:true}); return{...p,...allowed,updatedAt:new Date().toISOString()};
});
