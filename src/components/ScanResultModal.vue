<template>
  <ion-header>
    <ion-toolbar>
      <ion-title>Scan Result</ion-title>
      <ion-buttons slot="end">
        <ion-button @click="confirm" :strong="true">Add</ion-button>
      </ion-buttons>
    </ion-toolbar>
  </ion-header>
  <ion-content class="ion-padding">
    <div class="flex flex-col items-center mb-6">
        <div v-if="loading" class="my-4">
            <ion-spinner></ion-spinner>
            <p>Fetching product...</p>
        </div>
        <div v-else-if="product">
             <img :src="product.image_url || 'https://via.placeholder.com/150'" class="w-24 h-24 object-cover rounded-lg shadow-sm mb-2" />
             <h2 class="text-xl font-bold">{{ product.product_name || product.name || 'Unknown Product' }}</h2>
             <p class="text-gray-500">{{ product.brands || product.brand }}</p>
             <div v-if="product.calories_100g || product.serving_size" class="mt-4 p-3 bg-gray-100 dark:bg-gray-800 rounded text-sm w-full">
                <h3 class="font-bold mb-1">Nutrition Facts</h3>
                <p v-if="product.serving_size">Serving Size: {{ product.serving_size }}</p>
                <div class="grid grid-cols-2 gap-2 mt-2" v-if="product.calories_100g">
                    <div class="col-span-2 text-xs text-gray-400">Values per 100g</div>
                    <div>Cal: {{ product.calories_100g }}</div>
                    <div>Prot: {{ product.proteins_100g }}g</div>
                    <div>Fat: {{ product.fat_100g }}g</div>
                    <div>Sug: {{ product.sugars_100g }}g</div>
                </div>
             </div>
        </div>
        <div v-else class="text-center">
            <p class="text-red-500">Product Not Found</p>
            <p>Barcode: {{ barcode }}</p>
             <ion-button fill="outline" size="small" @click="isManual = true" v-if="!isManual">Create Manually</ion-button>
        </div>
    </div>

    <div v-if="product || isManual">
        <ion-item v-if="isManual">
          <ion-label position="stacked">Name</ion-label>
          <ion-input v-model="manualName"></ion-input>
        </ion-item>
        
        <ion-item>
          <ion-label position="stacked">Expiration Date</ion-label>
          <ion-input type="date" v-model="expirationDate"></ion-input>
        </ion-item>

        <div class="flex items-center justify-center my-6 gap-4">
             <ion-button shape="round" @click="quantity = Math.max(1, quantity - 1)">
                <ion-icon :icon="removeOutline"></ion-icon>
             </ion-button>
             <span class="text-3xl font-bold w-12 text-center">{{ quantity }}</span>
             <ion-button shape="round" @click="quantity++">
                <ion-icon :icon="addOutline"></ion-icon>
             </ion-button>
        </div>
        
        <ion-item>
          <ion-label position="stacked">Location</ion-label>
          <ion-select v-model="locationId" interface="popover">
            <ion-select-option v-for="loc in locations" :key="loc.id" :value="loc.id">
              {{ loc.name }}
            </ion-select-option>
          </ion-select>
        </ion-item>
    </div>
  </ion-content>
</template>

<script setup lang="ts">
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonButton, IonItem, IonLabel, IonInput, IonSelect, IonSelectOption, IonIcon, IonSpinner, modalController } from '@ionic/vue';
import { addOutline, removeOutline } from 'ionicons/icons';
import { ref, onMounted, computed } from 'vue';
import { useInventoryStore } from '@/stores/inventory';

const props = defineProps<{
    barcode: string;
}>();

const store = useInventoryStore();
const locations = computed(() => store.locations);

const product = ref<any>(null);
const loading = ref(true);
const isManual = ref(false);
const manualName = ref('');

const expirationDate = ref(new Date().toISOString().split('T')[0]);
const quantity = ref(1);
const locationId = ref(locations.value[0]?.id || 1);

const confirm = async () => {
    // If manual, create product first
    let prod = product.value;
    if (isManual.value && !prod) {
        prod = await store.addProduct({
            external_id: props.barcode,
            name: manualName.value,
            brand: 'Manual',
            default_unit: 'count'
        });
    } else if (prod && !prod.id) {
         // It was fetched from API but not DB
         prod = await store.addProduct({
             external_id: props.barcode,
             name: prod.product_name || prod.name,
             brand: prod.brands || prod.brand,
             image_url: prod.image_url,
             category: prod.categories,
             default_unit: 'count',
             calories_100g: prod.calories_100g,
             proteins_100g: prod.proteins_100g,
             fat_100g: prod.fat_100g,
             sugars_100g: prod.sugars_100g,
             salt_100g: prod.salt_100g,
             serving_size: prod.serving_size,
             serving_quantity: prod.serving_quantity,
             calories_serving: prod.calories_serving
         });
    }

    if (prod && prod.id) {
        // Add lot
        await store.addLot({
            product_id: prod.id,
            quantity: quantity.value,
            expiration_date: expirationDate.value,
            location_id: locationId.value
        });
    }

  modalController.dismiss(null, 'confirm');
};

onMounted(async () => {
    loading.value = true;
    product.value = await store.lookupProduct(props.barcode);
    loading.value = false;
});
</script>
