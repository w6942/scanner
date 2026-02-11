<script setup lang="ts">
import { onUnmounted, ref } from 'vue';
import { scan } from './tools/scan.ts';

const wsAddress = ref('wss://192.168.20.81:443');
let ws: WebSocket | null;
const connected = ref(false);
const wsError = ref();

onUnmounted(() => {
  if (ws) {
    ws.close();
    ws = null;
  }
})

function openScannerForAddress() {
  scan().subscribe(value => wsAddress.value = value);
}

function openScanner() {
  scan().subscribe(value => ws!.send(value));
}

function openWs() {
  const address = wsAddress.value.startsWith('ws') ? wsAddress.value :`ws://${ wsAddress.value }`;
  console.log(address);
  ws = new WebSocket(address);
  ws.addEventListener('open', console.log);
  ws.addEventListener('error', console.log);
  ws.addEventListener('close', console.log);
  ws.addEventListener('message', console.log);
  ws.onopen = () => connected.value = true;
  ws.onclose = () => connected.value = false;
  ws.onerror = e => wsError.value = e;
}
</script>

<template>
  <div>
    <div v-if="!connected">
      <input v-model="wsAddress" type="text" placeholder="请输入PC地址" />
      <button @click="openWs">连接</button>
      <button @click="openScannerForAddress">扫描</button>
    </div>
    <div v-else>
      已连接PC
      <button @click="openScanner">扫码</button>
    </div>
  </div>
  <Scanner />
</template>

<style scoped>

</style>
