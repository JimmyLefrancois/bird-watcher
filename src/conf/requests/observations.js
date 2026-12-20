import {addDoc, collection, deleteDoc, doc, updateDoc} from "firebase/firestore";
import {db} from "@/conf/firebase";
import {useObservationSync} from '@/store/observationSync'

export async function addObservationRequest(observation) {
  const observations = collection(db, 'observations')
  if (typeof navigator === 'undefined' || navigator.onLine !== false) return addDoc(observations, observation)
  const target = doc(observations)
  await useObservationSync().save(target, observation, true)
  return target
}

function saveChanges(target, changes) {
  const sync = useObservationSync()
  return sync.pending(target.id) ? sync.save(target, changes) : updateDoc(target, changes)
}

export function updateBirdsListFromCurrentObservationRequest(currentObservationQuery, observation) {
  return saveChanges(currentObservationQuery, {observedBirds: observation.observedBirds})
}

export function endObservationRequest(currentObservationQuery, date) {
  return saveChanges(currentObservationQuery, {endDate: date})
}

export function addCommentaireToCurrentObservationRequest(currentObservationQuery, commentaire) {
  return saveChanges(currentObservationQuery, {commentaire})
}

export async function editObservationRequest(currentEditingObservationQuery, currentEditingObservationListItem) {
  await updateDoc(currentEditingObservationQuery, currentEditingObservationListItem)
}

export async function removeObservationRequest(observation) {
  await deleteDoc(doc(db, "observations", observation.id))
}
