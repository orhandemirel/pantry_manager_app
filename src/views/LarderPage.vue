<template>
  <ion-page>
    <div class="bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display antialiased overflow-hidden h-screen flex flex-col">
      <!-- Top Status Bar Area (Mock) -->
      <div class="h-12 w-full bg-background-light dark:bg-background-dark shrink-0 flex items-end justify-between px-6 pb-2 select-none">
        <span class="text-xs font-bold tracking-widest opacity-80">Connected</span>
        <div class="flex gap-1.5">
          <span class="material-symbols-outlined text-[18px]">signal_cellular_alt</span>
          <span class="material-symbols-outlined text-[18px]">wifi</span>
          <span class="material-symbols-outlined text-[18px]">battery_full</span>
        </div>
      </div>

      <!-- Header -->
      <header class="flex items-center justify-between px-5 py-4 bg-background-light dark:bg-background-dark shrink-0">
        <div class="flex flex-col">
          <h1 class="text-2xl font-bold tracking-tight uppercase">Larder</h1>
          <span class="text-xs text-gray-400 font-medium tracking-wider uppercase">Sentinel Pantry</span>
        </div>
        <button @click="router.push('/tabs/scan')" class="flex items-center justify-center w-10 h-10 rounded bg-primary text-white hover:bg-opacity-90 active:scale-95 transition-transform shadow-lg shadow-primary/20">
          <span class="material-symbols-outlined font-bold">add</span>
        </button>
      </header>

      <!-- Search Area -->
      <div class="px-5 pb-2 shrink-0">
        <div class="relative group">
          <div class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <span class="material-symbols-outlined text-gray-500 group-focus-within:text-primary transition-colors">search</span>
          </div>
          <input 
            v-model="searchQuery"
            class="block w-full p-4 pl-10 text-sm bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-1 focus:ring-primary focus:border-primary placeholder-gray-500 dark:placeholder-gray-600 text-slate-900 dark:text-gray-100 transition-all shadow-sm" 
            placeholder="Search inventory..." 
            type="text"
          />
        </div>
      </div>

      <!-- Filter Chips -->
      <div class="px-5 py-4 shrink-0 border-b border-gray-200 dark:border-gray-800">
        <div class="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          <button 
            v-for="filter in filters" 
            :key="filter"
            @click="activeFilter = filter"
            :class="[
              'flex items-center justify-center px-4 py-2 text-sm font-medium rounded whitespace-nowrap transition-colors',
              activeFilter === filter 
                ? 'bg-primary text-white font-semibold shadow-md shadow-primary/10' 
                : 'bg-white dark:bg-surface-dark text-slate-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary/50'
            ]"
          >
            {{ filter }}
          </button>
        </div>
      </div>

      <!-- Inventory List -->
      <div class="flex-1 overflow-y-auto p-5 space-y-3">
        <div v-if="filteredProducts.length === 0" class="flex flex-col items-center justify-center py-10 text-gray-500">
           <p>No items found.</p>
        </div>

        <div 
            v-for="product in filteredProducts" 
            :key="product.id"
            @click="router.push('/tabs/larder/product/' + product.id)"
            class="group relative flex flex-col bg-white dark:bg-surface-dark rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm active:border-primary transition-all overflow-hidden cursor-pointer"
        >
            <!-- Status Bar (Mock Logic: Random for now or based on quantity) -->
            <div :class="['absolute left-0 top-0 bottom-0 w-1.5', getStatusBarColor(product)]"></div>
            
            <div class="flex items-center justify-between p-4 pl-5">
                <div class="flex flex-col gap-1.5">
                    <h3 class="text-base font-bold text-slate-900 dark:text-white leading-tight">{{ product.name }}</h3>
                    <div class="flex items-center gap-2">
                        <span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-primary/20 text-primary dark:text-teal-400 border border-primary/20">
                            {{ product.brand || 'No Brand' }}
                        </span>
                         <!-- Placeholder for Expiration Date - would need to find nearest expiry -->
                        <span class="text-xs text-gray-500 dark:text-gray-400">Lots: {{ getLotsCount(product.id) }}</span>
                    </div>
                </div>
                <div class="flex flex-col items-end justify-center min-w-[80px]">
                    <span :class="['text-xl font-bold', getQuantityColor(product)]">{{ getTotalQuantity(product.id) }}</span>
                    <span class="text-[10px] uppercase font-medium text-gray-500 dark:text-gray-400 tracking-wide">{{ product.default_unit || 'Units' }}</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { useInventoryStore } from '@/stores/inventory';
import { ref, computed, onMounted } from 'vue';

const router = useRouter();
const store = useInventoryStore();

const searchQuery = ref('');
const activeFilter = ref('All Items');
const filters = ['All Items', 'Protein', 'Grain', 'Water', 'Medical', 'Fuel'];

onMounted(() => {
    store.initialize();
});

const getLotsCount = (productId: number | undefined) => {
    if (!productId) return 0;
    return store.lots.filter(l => l.product_id === productId).length;
}

const getTotalQuantity = (productId: number | undefined) => {
    if (!productId) return 0;
    return store.lots
        .filter(l => l.product_id === productId)
        .reduce((sum, lot) => sum + lot.quantity, 0);
}

const filteredProducts = computed(() => {
    let result = store.products;
    
    // Search
    if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase();
        result = result.filter(p => 
            p.name.toLowerCase().includes(query) || 
            (p.brand && p.brand.toLowerCase().includes(query)) ||
            (p.category && p.category.toLowerCase().includes(query))
        );
    }

    // Filter
    if (activeFilter.value !== 'All Items') {
        const filter = activeFilter.value.toLowerCase();
        result = result.filter(p => {
             // Heuristic: Match category or name or loosely specific keywords
             const matchesCategory = p.category && p.category.toLowerCase().includes(filter);
             const matchesName = p.name.toLowerCase().includes(filter);
             
             // Specific mappings for MVP
             if (filter === 'water' && (p.category?.toLowerCase().includes('beverage') || p.name.toLowerCase().includes('drink'))) return true;
             if (filter === 'protein' && (p.category?.toLowerCase().includes('meat') || p.category?.toLowerCase().includes('seafood'))) return true;
             
             return matchesCategory || matchesName;
        });
    }

    return result;
});

const getStatusBarColor = (product: any) => {
    const qty = getTotalQuantity(product.id);
    if (qty === 0) return 'bg-status-red';
    if (qty < 5) return 'bg-status-amber';
    return 'bg-status-green';
};

const getQuantityColor = (product: any) => {
     const qty = getTotalQuantity(product.id);
     if (qty === 0) return 'text-status-red';
     if (qty < 5) return 'text-status-amber';
     return 'text-slate-900 dark:text-white';
};
</script>
