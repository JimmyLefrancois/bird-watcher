import {before, after, test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {assertFails, assertSucceeds, initializeTestEnvironment} from '@firebase/rules-unit-testing'
import {
  collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where
} from 'firebase/firestore'

const projectId = 'demo-plumes'
let env, owner, other, guest, signedOut

before(async () => {
  assert.equal(process.env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8180', 'Utiliser l’émulateur local')
  env = await initializeTestEnvironment({
    projectId,
    firestore: {
      host: '127.0.0.1', port: 8180,
      rules: await readFile(new URL('../firestore.rules', import.meta.url), 'utf8')
    }
  })
  await env.clearFirestore()
  owner = env.authenticatedContext('alice').firestore()
  other = env.authenticatedContext('bob').firestore()
  guest = env.authenticatedContext('guest', {firebase: {sign_in_provider: 'anonymous'}}).firestore()
  signedOut = env.unauthenticatedContext().firestore()
})

after(async () => env?.cleanup())

for (const name of ['observations', 'places']) {
  const data = name === 'places' ? {name: 'Bois'} : {observedBirds: [], isPublic: true}
  test(name + ' — droits du propriétaire et requêtes filtrées', async () => {
    const target = doc(owner, name, 'sortie')
    await assertSucceeds(setDoc(target, {...data, user: 'alice'}))
    await assertSucceeds(getDoc(target))
    await assertSucceeds(updateDoc(target, data))
    const rows = await assertSucceeds(getDocs(query(collection(owner, name), where('user', '==', 'alice'))))
    assert.equal(rows.size, 1)
    await assertFails(getDocs(collection(owner, name)))
    await assertFails(updateDoc(target, {user: 'bob'}))
    await assertFails(setDoc(target, data))
    await assertFails(setDoc(doc(owner, name, 'autre'), {...data, user: 'bob'}))
    for (const client of [other, guest, signedOut]) {
      const foreign = doc(client, name, 'sortie')
      await assertFails(getDoc(foreign))
      await assertFails(getDocs(query(collection(client, name), where('user', '==', 'alice'))))
      await assertFails(updateDoc(foreign, data))
      await assertFails(setDoc(foreign, {...data, user: 'bob'}))
      await assertFails(deleteDoc(foreign))
    }
    await assertSucceeds(deleteDoc(target))
  })

  test(name + ' — un invité Firebase conserve ses propres données', async () => {
    const target = doc(guest, name, 'test-invite')
    await assertFails(setDoc(doc(signedOut, name, 'sans-session'), {...data, user: 'guest'}))
    await assertFails(setDoc(target, data))
    await assertSucceeds(setDoc(target, {...data, user: 'guest'}))
    await assertSucceeds(getDoc(target))
    await assertSucceeds(updateDoc(target, data))
    await assertFails(getDoc(doc(owner, name, 'test-invite')))
    await assertSucceeds(deleteDoc(target))
  })
}

test('aucun droit implicite sur les autres collections et sous-collections', async () => {
  await assertFails(setDoc(doc(owner, 'autres', 'id'), {user: 'alice'}))
  await assertFails(setDoc(doc(owner, 'places', 'id', 'notes', 'test'), {user: 'alice'}))
})
