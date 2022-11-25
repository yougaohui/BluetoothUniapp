<template>
	<view>
		<button @click="scanDevice()">扫描蓝牙</button>
		<button @click="stopBlueDiscover()">停止扫描</button>
		<view v-for="(device,index) in devices" :key="device.deviceId">
			<view style="position: relative; width: 100%; padding: 10rpx;" @click="onDevicesClickItem(device)">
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
				if (uni.getSystemInfoSync().platform == "android") {
					var context2 = plus.android.importClass("android.content.Context");
					var locationManager = plus.android.importClass(
						"android.location.LocationManager");
					var main = plus.android.runtimeMainActivity();
					var mainSvr = main.getSystemService(context2.LOCATION_SERVICE);
					var r = mainSvr.isProviderEnabled(locationManager.GPS_PROVIDER);
					console.log('--------' + r)
					if (!r) {
						uni.showToast({
							title: '请先打开定位服务',
							icon: 'none'
						})
						reject()
						return false;
					}
				}
				this.$store.dispatch("openBlueTooth");
				let that = this;
				//开启蓝牙扫描监听
				uni.startBluetoothDevicesDiscovery({
					success: (res) => {
						uni.onBluetoothDeviceFound(
							res => {
								var devices = [];
								res.devices.forEach(
									device => {
										if (!device.name && !device.localName) {
											return;
										};
										console.log(device);
										that.devices.push(device);
										let map = new Map();
										that.devices.filter(device => !map.has(device.deviceId) && map
											.set(device.deviceId, 1));
									});
							})
					},
					fail: (error) => {
						reject(error);
					}
				})
			},
			startBluetoothDevicesDiscovery() {
				this.$store.dispatch("openBluetooth");
				let that = this;
				uni.startBluetoothDevicesDiscovery({
					success: (res) => {
						uni.showLoading({
							title: 'scanning',
							duration: 2 * 1000
						})
						that.onBluetoothDeviceFound()
					},
					fail: (res) => {
						console.log(res)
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
						console.log(device);
						that.devices.push(device);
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
				this.$store.dispatch("createBLEConnection",device)
				// uni.createBLEConnection({
				// 	deviceId: device.deviceId,
				// 	timeout: 5000,
				// 	success: (res) => {
				// 		console.log(res)
				// 	},
				// 	fail: (res) => {
				// 		console.log(res)
				// 	},
				// 	complete() {
				// 		uni.hideLoading();
				// 	}
				// });
			}
		}
	}
</script>

<style>
</style>
