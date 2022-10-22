<template>
	<view>
		<button @click="scanDevice()">扫描蓝牙</button>
		<button @click="stopBlueDiscover()">停止扫描</button>
		<view v-for="(device,index) in devices" :key="device.deviceId">
			<view style="position: relative; width: 100%; padding: 10rpx;">
				<view>{{device.name}}</view>
				<view>{{device.deviceId}}</view>
				<view style="position: absolute; right: 30rpx; top:50%; margin-top: -20rpx;">{{device.RSSI}}</view>
			</view>
			<view style="width: 100%; height: 3rpx; background-color: black;"></view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				devices: []
			}
		},
		onLoad() {

		},
		methods: {
			scanDevice() {
				this.$store.dispatch("startScanDevice").then(res => {
					console.log(res)
				}).catch(res => {
					console.log(res)
				});
			},
			startBluetoothDevicesDiscovery() {
				let that = this;
				uni.startBluetoothDevicesDiscovery({
					success: (res) => {
						uni.showLoading({
							title: 'scanning',
							duration: 2 * 1000
						})
						that.onBluetoothDeviceFound()
					}
				})
			},
			onBluetoothDeviceFound() {
				let that = this;
				uni.onBluetoothDeviceFound((res) => {
					if (res) {
						uni.hideLoading();
					}
					res.devices.forEach(device => {
						if (!device.name && !device.localName) {
							return;
						};
						console.log(device)
						that.devices.push(device)
						let map = new Map();
						that.devices.filter(device => !map.has(device.deviceId) && map.set(device.deviceId,
							1));
					});
				})
			},
			stopBlueDiscover() {
				uni.stopBluetoothDevicesDiscovery({
					success: (res) => {
						console.log(res)
					}
				})
			},
			onDevicesClickItem(device) {
				console.log(device)
				this.stopBlueDiscover();
				uni.showLoading({
					title: '正在连接...',
					mask: false
				})
				uni.createBLEConnection({
					deviceId: device.deviceId,
					timeout: 5000,
					success: (res) => {
						console.log(res)
					},
					fail: (res) => {
						console.log(res)
					},
					complete() {
						uni.hideLoading();
					}
				});
			}
		}
	}
</script>

<style>
</style>
