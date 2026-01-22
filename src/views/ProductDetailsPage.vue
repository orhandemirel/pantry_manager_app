<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/larder"></ion-back-button>
        </ion-buttons>
        <ion-title>Product Details</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="openAddLotModal">
            <ion-icon :icon="addOutline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <div v-if="product" :class="[isDark ? 'bg-background-dark text-white' : 'bg-background-light text-primary', 'p-4 min-h-full']">
        <div class="flex flex-col items-center mb-6">
           <img :src="product.image_url || 'https://via.placeholder.com/150'" class="w-32 h-32 object-cover rounded-lg shadow-md mb-4" />
           <h1 class="text-2xl font-bold text-center">{{ product.name }}</h1>
           <p :class="isDark ? 'text-gray-400' : 'text-gray-600'">{{ product.brand }}</p>
           <ion-badge color="secondary" class="mt-2">{{ product.category || 'Uncategorized' }}</ion-badge>
        </div>

        <div class="mb-6" v-if="product.calories_100g || product.serving_size">
             <div :class="[isDark ? 'bg-surface-dark border-white/5' : 'bg-white border-black/5', 'm-0 rounded-xl border shadow-sm overflow-hidden']">
                <div class="p-4 border-b" :class="isDark ? 'border-white/5' : 'border-black/5'">
                    <h3 class="text-lg font-bold">Nutrition Facts</h3>
                    <p class="text-sm opacity-80" v-if="product.serving_size">Serving Size: {{ product.serving_size }}</p>
                </div>
                <div class="p-4" v-if="product.calories_100g">
                    <div class="grid grid-cols-2 gap-y-1 text-sm">
                        <div class="col-span-2 text-xs opacity-60 mb-2">Values per 100g</div>
                         <div class="font-semibold">Calories</div><div class="text-right">{{ product.calories_100g }}</div>
                         <div class="font-semibold">Protein</div><div class="text-right">{{ product.proteins_100g }}g</div>
                         <div class="font-semibold">Fat</div><div class="text-right">{{ product.fat_100g }}g</div>
                         <div class="font-semibold">Sugar</div><div class="text-right">{{ product.sugars_100g }}g</div>
                         <div class="font-semibold">Salt</div><div class="text-right">{{ product.salt_100g }}g</div>
                    </div>
                </div>
             </div>
        </div>

        <div class="mb-4">
           <h2 :class="[isDark ? 'border-gray-700' : 'border-gray-200', 'text-lg font-bold mb-2 border-b pb-1']">Inventory Lots</h2>
           
           <div v-if="lots.length === 0" class="text-center opacity-60 py-4">
              <p>No inventory for this product.</p>
           </div>
           
           <ion-list v-else :class="isDark ? 'bg-transparent' : 'bg-transparent'">
             <ion-item-sliding v-for="lot in lots" :key="lot.id">
               <ion-item :color="isDark ? 'dark' : 'light'">
                 <ion-label>
                   <h3 class="font-bold">Expire: {{ formatDate(lot.expiration_date) }}</h3>
                   <p>Location: {{ getLocationName(lot.location_id) }}</p>
                 </ion-label>
                 <ion-badge slot="end" :color="getExpirationColor(lot.expiration_date)">
                    {{ lot.quantity }}
                 </ion-badge>
               </ion-item>
               
               <ion-item-options side="end">
                 <ion-item-option color="danger" @click="consumeLot(lot)">Consume</ion-item-option>
               </ion-item-options>
             </ion-item-sliding>
           </ion-list>
        </div>
      </div>
      
      <div v-else class="flex justify-center items-center h-full">
         <p>Product not found.</p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonButton, IonIcon, IonBadge, IonList, IonItem, IonLabel, IonItemSliding, IonItemOptions, IonItemOption, modalController, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent } from '@ionic/vue';
import { addOutline } from 'ionicons/icons';
import { useInventoryStore, type Product, type Lot } from '@/stores/inventory';
import { useRoute } from 'vue-router';
import { computed, onMounted, ref } from 'vue';
import AddLotModal from '@/components/AddLotModal.vue';
import { useTheme } from '@/services/ThemeService';

const route = useRoute();
const store = useInventoryStore();
const productId = ref<number | null>(null);
const { isDark } = useTheme();

const product = computed(() => store.products.find(p => p.id === productId.value));
const lots = computed(() => store.lots.filter(l => l.product_id === productId.value).sort((a, b) => {
    if (!a.expiration_date) return 1;
    if (!b.expiration_date) return -1;
    return new Date(a.expiration_date).getTime() - new Date(b.expiration_date).getTime();
}));

const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString();
};

const getLocationName = (locId?: number) => {
    return store.locations.find(l => l.id === locId)?.name || 'Unknown';
};

const getExpirationColor = (dateStr?: string) => {
    if (!dateStr) return 'success';
    const now = new Date();
    const exp = new Date(dateStr);
    const diffTime = exp.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'danger';
    if (diffDays < 30) return 'warning';
    return 'success';
};

const openAddLotModal = async () => {
    if (!productId.value) return;
    
    const modal = await modalController.create({
        component: AddLotModal,
    });
    
    modal.present();
    
    const { data, role } = await modal.onWillDismiss();
    
    if (role === 'confirm') {
        await store.addLot({
            product_id: productId.value,
            quantity: data.quantity,
            expiration_date: data.expiration_date,
            location_id: data.location_id
        });
    }
};

const consumeLot = async (lot: Lot) => {
    // TODO: Implement consumption logic (reduce quantity or delete)
    // For now, let's just log
    console.log('Consuming lot', lot);
    // Ideally we'd have a store action updateLot or deleteLot
    // await store.consumeLot(lot.id, 1);
};

onMounted(() => {
    const id = route.params.id;
    if (id) {
        productId.value = Number(id);
    }
});
</script>
