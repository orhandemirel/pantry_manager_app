<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Scanner</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <div v-if="!isSupported" :class="[isDark ? 'bg-background-dark text-white' : 'bg-background-light text-primary', 'flex flex-col items-center justify-center p-6 h-full space-y-4']">
        <h2 class="text-xl font-bold">Simulator</h2>
        <p :class="[isDark ? 'text-gray-400' : 'text-gray-600', 'text-center']">Camera scanning is not available in browser. Enter a barcode manually.</p>
        
        <ion-item class="w-full" :color="isDark ? 'dark' : ''">
            <ion-label position="stacked">Barcode</ion-label>
            <ion-input v-model="manualBarcode" placeholder="e.g. 123456789"></ion-input>
        </ion-item>
        
        <ion-button expand="block" class="w-full" @click="handleScan(manualBarcode)">
            Simulate Scan
        </ion-button>
        
        <div :class="[isDark ? 'bg-surface-dark border-white/5' : 'bg-white border-black/5', 'mt-8 p-4 rounded-lg border w-full']">
            <p class="text-sm font-bold mb-2">Test Barcodes:</p>
            <ul class="text-sm space-y-2">
                <li @click="manualBarcode = '3017620422003'" class="text-primary-highlight font-bold cursor-pointer hover:underline">Nutella (3017620422003)</li>
                <li @click="manualBarcode = '5449000000996'" class="text-primary-highlight font-bold cursor-pointer hover:underline">Coca Cola (5449000000996)</li>
                <li @click="manualBarcode = '0000105000073'" class="text-primary-highlight font-bold cursor-pointer hover:underline">Herbal Tea (0000105000073)</li>
            </ul>
        </div>
      </div>
      
      <div v-else class="relative h-full">
          <div class="absolute inset-0 z-0 bg-black">
             <!-- Camera Preview is behind webview -->
          </div>
          <div class="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none">
              <div class="w-64 h-64 border-2 border-white rounded-lg"></div>
              <p class="text-white mt-4 font-bold bg-black/50 px-4 py-1 rounded">Scan a barcode</p>
          </div>
          
          <div class="absolute bottom-10 left-0 right-0 z-20 flex justify-center pointer-events-auto">
               <ion-button color="light" shape="round" @click="stopScan">
                   <ion-icon :icon="stopCircleOutline" slot="icon-only"></ion-icon>
               </ion-button>
          </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonIcon, IonItem, IonLabel, IonInput, useIonRouter, modalController, onIonViewDidEnter, onIonViewWillLeave } from '@ionic/vue';
import { stopCircleOutline } from 'ionicons/icons';
import { ref } from 'vue';
import { Capacitor } from '@capacitor/core';
import { BarcodeScanner, BarcodeFormat, LensFacing } from '@capacitor-mlkit/barcode-scanning';
import ScanResultModal from '@/components/ScanResultModal.vue';
import { useTheme } from '@/services/ThemeService';

const router = useIonRouter();
const isSupported = ref(false);
const manualBarcode = ref('');
const { isDark } = useTheme();

const checkSupport = async () => {
    if (Capacitor.getPlatform() === 'web') {
        isSupported.value = false; // Force manual for web for now
        return;
    }
    const result = await BarcodeScanner.isSupported();
    isSupported.value = result.supported;
};

const startScan = async () => {
    if (!isSupported.value) return;
    
    // Check permission
    const status = await BarcodeScanner.checkPermissions();
    if (status.camera !== 'granted') {
        const request = await BarcodeScanner.requestPermissions();
        if (request.camera !== 'granted') return;
    }
    
    // Hide native background
    document.body.classList.add('barcode-scanner-active');
    document.body.style.background = 'transparent';
    
    // Start scan
    await BarcodeScanner.addListener('barcodesScanned', async (result) => {
        if (result.barcodes.length > 0) {
            await stopScan();
            await handleScan(result.barcodes[0].rawValue || '');
        }
    });

    await BarcodeScanner.startScan({ 
        formats: [BarcodeFormat.UpcA, BarcodeFormat.UpcE, BarcodeFormat.Ean13, BarcodeFormat.Ean8],
        lensFacing: LensFacing.Back 
    });
};

const stopScan = async () => {
    if (!isSupported.value) return;
    document.body.classList.remove('barcode-scanner-active');
    document.body.style.background = '';
    await BarcodeScanner.removeAllListeners();
    await BarcodeScanner.stopScan();
};

const handleScan = async (barcode: string) => {
    if (!barcode) return;
    
    const modal = await modalController.create({
        component: ScanResultModal,
        componentProps: { barcode }
    });
    
    modal.present();
    
    const { role } = await modal.onWillDismiss();
    if (role === 'confirm') {
        // Maybe navigate to larder or just toast
        // router.push('/tabs/larder');
    }
    
    // If native, restart scan? Or stay stopped.
    if (isSupported.value) {
        // Optional: restart scan loop
        // startScan();
    }
};

onIonViewDidEnter(() => {
    checkSupport().then(() => {
        if (isSupported.value) {
            startScan();
        }
    });
});

onIonViewWillLeave(() => {
    stopScan();
});
</script>

<style>
body.barcode-scanner-active {
    visibility: hidden;
    background: transparent;
}
</style>
