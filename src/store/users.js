import {defineStore} from "pinia";
import {auth} from '@/conf/firebase'
import {ref} from "vue";
import { deleteUser, sendPasswordResetEmail } from "firebase/auth";

import {
  EmailAuthProvider,
  linkWithCredential,
  signInAnonymously,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword, signOut
} from "firebase/auth";

export const useUsersStore = defineStore('users', () => {

  const currentUser = ref(null)
  const userKey = ref(null)

  function setCurrentUser(user) {
    currentUser.value = user
    userKey.value = user.uid + user.isAnonymous
  }

  function fetchUser() {
    auth.onAuthStateChanged(user => {
      if (user) setCurrentUser(user)
    })
  }

  async function logout() {
    try {
      await signOut(auth)
      currentUser.value = null
    } catch (error) {
      console.log(error)
    }
  }

  async function resetPassword(email) {
    console.log(email)
    try {
      await sendPasswordResetEmail(auth, email)
    } catch (error) {
      console.log(error)
    }
  }

  async function loginWithEmail(user) {
    await signInWithEmailAndPassword(auth, user.email, user.password)
  }

  async function loginAsAnonymous() {
    try {
      await signInAnonymously(auth)
    } catch (error) {
      console.log(error)
    }
  }

  async function createAccount(user) {
    if (auth.currentUser?.isAnonymous) throw new Error('Une session invitée est déjà active.')
    const result = await createUserWithEmailAndPassword(auth, user.email, user.password)
    setCurrentUser(result.user)
  }

  async function removeAccount() {
    const user = auth.currentUser
    await deleteUser(user)
  }

  async function linkAnonymousAccountToCreatedAccount(user) {
    const guest = auth.currentUser
    const guestId = currentUser.value?.uid
    if (!guest?.isAnonymous || guest.uid !== guestId) {
      throw new Error('La session invitée a changé.')
    }

    const credential = EmailAuthProvider.credential(user.email, user.password)
    const result = await linkWithCredential(guest, credential)
    if (result.user.uid !== guestId || result.user.isAnonymous || auth.currentUser?.uid !== guestId) {
      throw new Error('La liaison du compte invité n’a pas été confirmée.')
    }
    setCurrentUser(result.user)
  }

  return {
    currentUser, loginWithEmail, loginAsAnonymous, fetchUser, createAccount, logout, userKey, removeAccount, linkAnonymousAccountToCreatedAccount, resetPassword
  }
})
