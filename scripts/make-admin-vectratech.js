const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getAuth } = require('firebase-admin/auth');
require('dotenv').config({ path: '.env.local' });

if (getApps().length === 0) {
  initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

const db = getFirestore();
const auth = getAuth();

const fullPermissions = {
  stay: 'manage',
  food: 'manage',
  emergency: 'manage',
  community: 'manage',
  services: 'manage',
  blog: 'manage',
  users: 'manage',
  matrimony: 'manage',
  blood_bank: 'manage',
  events: 'manage',
  ambulance: 'manage',
  government_services: 'manage',
  legal: 'manage',
  chamber_of_commerce: 'manage'
};

async function main() {
  const targetEmail = 'dm@vectratech.in';
  const targetPhone = '+919363413008';
  const rawPhone = '9363413008';
  
  console.log(`Setting up Admin: ${targetEmail} / ${targetPhone}`);

  // Check Auth by email
  let userByEmail = null;
  try {
    userByEmail = await auth.getUserByEmail(targetEmail);
    console.log(`Found Auth user by email: ${userByEmail.uid}`);
  } catch (e) {
    if (e.code !== 'auth/user-not-found') console.error('Error finding user by email:', e);
  }

  // Check Auth by phone
  let userByPhone = null;
  try {
    userByPhone = await auth.getUserByPhoneNumber(targetPhone);
    console.log(`Found Auth user by phone: ${userByPhone.uid} (email: ${userByPhone.email})`);
  } catch (e) {
    if (e.code !== 'auth/user-not-found') console.error('Error finding user by phone:', e);
  }

  let uid = '';

  if (userByEmail && userByPhone && userByEmail.uid !== userByPhone.uid) {
    console.log(`Notice: Email user (${userByEmail.uid}) and Phone user (${userByPhone.uid}) are different.`);
    console.log(`We will merge/unify them onto Phone user ${userByPhone.uid} or Email user ${userByEmail.uid}.`);
    // Delete the separate email user if it has no data, or remove phone from phone user
    // Let's inspect userByEmail and userByPhone
    console.log('userByEmail:', JSON.stringify(userByEmail));
    console.log('userByPhone:', JSON.stringify(userByPhone));
    
    // Unlink phone or update
    uid = userByPhone.uid;
    // Delete orphan email user if needed
    await auth.deleteUser(userByEmail.uid);
    console.log(`Deleted separate email auth user ${userByEmail.uid} to merge onto ${uid}`);
    await auth.updateUser(uid, {
      email: targetEmail,
      emailVerified: true
    });
  } else if (userByPhone) {
    uid = userByPhone.uid;
    console.log(`Using existing phone Auth user ${uid}, updating email to ${targetEmail}`);
    await auth.updateUser(uid, {
      email: targetEmail,
      emailVerified: true
    });
  } else if (userByEmail) {
    uid = userByEmail.uid;
    console.log(`Using existing email Auth user ${uid}, updating phone to ${targetPhone}`);
    await auth.updateUser(uid, {
      phoneNumber: targetPhone,
      emailVerified: true
    });
  } else {
    console.log('Creating new Auth user...');
    const created = await auth.createUser({
      email: targetEmail,
      phoneNumber: targetPhone,
      emailVerified: true,
      displayName: 'Admin (Vectratech)',
      password: 'Password@123'
    });
    uid = created.uid;
    console.log(`Created Auth user: ${uid}`);
  }

  // Set custom claims
  await auth.setCustomUserClaims(uid, { role: 'admin' });
  console.log(`✅ Set custom claim { role: 'admin' } on Auth user ${uid}`);

  // Now update Firestore
  const userRef = db.collection('users').doc(uid);
  const snap = await userRef.get();
  const existingData = snap.exists ? snap.data() : {};

  const updatedDoc = {
    uid,
    email: targetEmail,
    phone: targetPhone,
    full_name: existingData.full_name && existingData.full_name !== 'Phone User' ? existingData.full_name : 'Admin (Vectratech)',
    role: 'admin',
    permissions: fullPermissions,
    is_active: true,
    email_verified: true,
    phone_verified: true,
    updated_at: new Date().toISOString()
  };

  if (!snap.exists) {
    updatedDoc.created_at = new Date().toISOString();
  }

  await userRef.set(updatedDoc, { merge: true });
  console.log(`✅ Firestore users/${uid} updated with role: 'admin' and all module permissions!`);

  // Check if any other doc had this phone/email in Firestore and clean up / sync
  const queryEmail = await db.collection('users').where('email', '==', targetEmail).get();
  for (const docSnap of queryEmail.docs) {
    if (docSnap.id !== uid) {
      console.log(`Found duplicate Firestore doc by email ${docSnap.id}, updating/removing...`);
      await docSnap.ref.delete();
    }
  }

  console.log('\n--- Final Configuration ---');
  console.log(`UID: ${uid}`);
  console.log(`Email: ${targetEmail}`);
  console.log(`Phone: ${targetPhone}`);
  console.log(`Role: admin`);
  console.log(`Permissions:`, JSON.stringify(fullPermissions, null, 2));
  console.log('---------------------------\n');
}

main().catch(console.error);
