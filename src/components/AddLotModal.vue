<template>
  <ion-header>
    <ion-toolbar>
      <ion-buttons slot="start">
        <ion-button color="medium" @click="cancel">Cancel</ion-button>
      </ion-buttons>
      <ion-title>Add Lot</ion-title>
      <ion-buttons slot="end">
        <ion-button @click="confirm" :strong="true">Confirm</ion-button>
      </ion-buttons>
    </ion-toolbar>
  </ion-header>
  <ion-content class="ion-padding">
    <ion-item>
      <ion-label position="stacked">Expiration Date</ion-label>
      <ion-input type="date" v-model="expirationDate"></ion-input>
    </ion-item>
    <ion-item>
      <ion-label position="stacked">Quantity</ion-label>
      <ion-input type="number" v-model="quantity"></ion-input>
    </ion-item>
    <ion-item>
      <ion-label position="stacked">Location</ion-label>
      <ion-select v-model="locationId" interface="popover">
        <ion-select-option v-for="loc in locations" :key="loc.id" :value="loc.id">
          {{ loc.name }}
        </ion-select-option>
      </ion-select>
    </ion-item>
  </ion-content>
</template>

<script setup lang="ts">
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonButton, IonItem, IonLabel, IonInput, IonSelect, IonSelectOption, modalController } from '@ionic/vue';
import { ref, computed } from 'vue';
import { useInventoryStore } from '@/stores/inventory';

const store = useInventoryStore();
const locations = computed(() => store.locations);

const expirationDate = ref(new Date().toISOString().split('T')[0]);
const quantity = ref(1);
const locationId = ref(locations.value[0]?.id || 1);

const cancel = () => modalController.dismiss(null, 'cancel');

const confirm = () => {
  modalController.dismiss({
    expiration_date: expirationDate.value,
    quantity: Number(quantity.value),
    location_id: locationId.value
  }, 'confirm');
};
</script>
