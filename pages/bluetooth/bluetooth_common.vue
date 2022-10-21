<template>
	<view>
		<button @click="scanDevice()">scan3</button>
		<view v-for="(device,index) in devices" :key="device.deviceId">
			<view>
				<!-- <view>{{device.localName}}</view> -->
				<view>{{device.localName}}</view>
				<!-- <view style="position: absolute; top: 25%; right: 10rpx;">ccc</view> -->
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
				let that = this;
				uni.openBluetoothAdapter({
					success: (res) => {
						console.log("openBluetoothAdapter====>>" + res)
						that.startBluetoothDevicesDiscovery();
					},
					fail: (error) => {
						console.log(error)
					}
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
						console.log("onBluetoothDeviceFound====>>" + device.name)
						that.devices.push(device)
						//ȥ��
						let map = new Map();
						that.devices.filter(device => !map.has(device.deviceId) && map.set(device.deviceId,
							1));
					});
				})
			}
		}
	}
</script>

<style>
</style>
