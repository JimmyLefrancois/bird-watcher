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

  const guestExit = ref(null)
  let resolveExit

  // Ne pas se fier à une liste encore en chargement ou incomplète hors ligne.
  function confirmGuestExit(action) {
    if (!currentUser.value?.isAnonymous) return Promise.resolve(true)
    if (resolveExit) return Promise.resolve(false)
    guestExit.value = {action, uid: currentUser.value.uid}
    return new Promise(resolve => { resolveExit = resolve })
  }

  function answerGuestExit(leave = false) {
    if (!resolveExit) return
    const sameGuest = currentUser.value?.isAnonymous && currentUser.value.uid === guestExit.value.uid
    resolveExit(leave === true && !!sameGuest)
    resolveExit = null
    guestExit.value = null
  }

  function setCurrentUser(user) {
    if (guestExit.value && (user?.uid !== guestExit.value.uid || !user?.isAnonymous)) answerGuestExit()
    currentUser.value = user
    userKey.value = user ? user.uid + user.isAnonymous : null
  }

  function fetchUser() {
    return auth.onAuthStateChanged(setCurrentUser)
  }

  async function logout() {
    await signOut(auth)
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
    guestExit, confirmGuestExit, answerGuestExit,
    currentUser, loginWithEmail, loginAsAnonymous, fetchUser, createAccount, logout, userKey, removeAccount, linkAnonymousAccountToCreatedAccount, resetPassword
  }
})
