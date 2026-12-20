import {addDoc, collection, updateDoc, doc} from "firebase/firestore";
import {db} from "@/conf/firebase";
import {useObservationSync} from '@/store/observationSync'

export async function addPlaceRequest(place) {
  const places = collection(db, 'places')
  if (typeof navigator === 'undefined' || navigator.onLine !== false) return addDoc(places, place)
  const target = doc(places)
  await useObservationSync().save(target, place, true)
  return {id: target.id, local: true}
}

export async function removePlaceRequest(place) {
  await updateDoc(doc(db, "places", place.id), {archived: true})
}
