import Vue from 'vue'
import Vuex from 'vuex'
Vue.use(Vuex)
const store = new Vuex.Store({
	state: {
		testvuex: false,
		colorIndex: 0,
		colorList: ['#FF0000', '#00FF00', '#0000FF'],
		noMatchLeftWindow: true,
		active: 'componentPage',
		deviceList: [], //我的绑定的蓝牙设备
		findDeviceList: [], //发现的
		isConnect: 'false', //是否连接蓝牙设备
		roleList: [], //获取角色列表
		currentRole: {},
		blueState: false, //当前蓝牙状态，开启，关闭
		deviceObj: {
			
		}, //已连接的蓝牙设备
		findDeviceChange: 0,
		discoveryBlueState: false, //是否在蓝牙搜索状态
	},
	mutations: {
		saveIsConnect(_state, _data) {
			_state.isConnect = _data.toString();
			if (_state.isConnect !== 'true') {
				_state.discoveryBlueState = false;
				_state.findDeviceList = [];
				_state.deviceObj = {};
				_state.isConnect = 'false'
			}
		},
		setBlueState(_state, _data) {
			_state.blueState = _data;
			if (!_data) {
				_state.discoveryBlueState = false;
				_state.findDeviceList = [];
				_state.deviceObj = {};
				_state.isConnect = 'false'
			}
		},
		setDiscoveryBlueState(_state, _data) {
			_state.discoveryBlueState = _data;
		},
		saveMyDevice(_state, _data) {
			_state.name = _data.name || ''
			_state.deviceObj = _data;
		},
		setDeviceList(_state, _data) {
			_state.deviceList = _data;
		}
	},
	getters: {
		currentColor(state) {
			return state.colorList[state.colorIndex]
		}
	},
	actions: {
		openBlueTooth(context, data = {}) {
			return new Promise((resolve, reject) => {
				uni.openBluetoothAdapter({
					success: e => {
						resolve()
					},
					fail: e => {
						console.log(e)
						if (e.errCode == 10001) {
							uni.showToast({
								title: '请先打开蓝牙',
								icon: 'none'
							})
						}
						reject(false)
					}
				})
			})
		},
		/**
		 * 	断开蓝牙模块
		 */
		closeBluetoothAdapter(context, data = {}) {
			return new Promise((resolve, reject) => {
				uni.closeBluetoothAdapter({
					success: res => {
						context.commit('saveIsConnect', 'false')
						context.commit('saveMyDevice', {})
						context.commit('setBlueState', false)
						resolve()
					}
				})
			})
		},
		startScanDevice(context, data = {}) {
			return new Promise((resolve, reject) => {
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
				this.dispatch("openBlueTooth");
				//开启蓝牙扫描监听
				uni.startBluetoothDevicesDiscovery({
					success: (res) => {
						uni.onBluetoothDeviceFound(
							devices => {
								uni.getBluetoothDevices({
									success: (res) => {
										var devices = [];
										res.devices.forEach(
											device => {
												if (!device
													.name &&
													!device
													.localName
												) {
													return;
												};
												devices
													.push(
														device
													)
											});
										if (devices && devices
											.length > 0) {
											console.log(
												"resolve")
											resolve(devices)
										}
									}
								})
							})
					},
					fail: (error) => {
						reject(error);
					}
				})
			})
		},
		createBLEConnection(context, data = {}) {
			return new Promise((resolve, reject) => {
				if (context.state.isConnect == 'true') {
					resolve()
					return;
				}
				uni.createBLEConnection({
					// 这里的 deviceId 需要已经通过 createBLEConnection 与对应设备建立链接
					deviceId: data.deviceId,
					success: res => {
						console.log(res);
						console.log('连接蓝牙成功:' + res.errMsg, data);
						context.commit("saveMyDevice", data)
						context.dispatch("onBLEConnectionStateChange")
						context.commit("saveIsConnect", "true")
						resolve(res)
					},
					fail: e => {
						console.log('连接低功耗蓝牙失败，错误码：' + e.errCode);
						if (e.errCode !== 0) {
							uni.showToast({
								title: InitTypes(e.errCode),
								icon: 'none'
							})
						}
						reject(res)
					}
				});
			});
		},
		onBLEConnectionStateChange(context, data = {}) {
			return new Promise((resolve, reject) => {
				uni.onBLEConnectionStateChange(res => {
					// 该方法回调中可以用于处理连接意外断开等异常情况
					console.log(`蓝牙连接状态 -------------------------->`);
					console.log(JSON.stringify(res));
					context.commit("saveIsConnect", res.connected)
					if (!res.connected) {
						context.commit('saveMyDevice', {})
					}
					resolve(res)
				});
			});
		},
		stopBluetoothDevicesDiscovery(context, data = {}) {
			return new Promise((resolve, reject) => {
				/**
				 * 停止搜索蓝牙设备
				 */
				uni.stopBluetoothDevicesDiscovery({
					success: e => {
						console.log('停止查找了哦哦哦哦哦')
						resolve(true)
					},
					fail: e => {
						console.log('停止搜索蓝牙设备失败，错误码：' + e.errCode);
						if (e.errCode !== 0) {
							uni.showToast({
								title: InitTypes(e.errCode),
								icon: 'none'
							})
						}
					}
				});
			});
		},
		/**
		 * 断开低功耗蓝牙
		 */
		closeBLEConnection(context, data = {}) {
			return new Promise((resolve, reject) => {
				uni.closeBLEConnection({
					// 这里的 deviceId 需要已经通过 createBLEConnection 与对应设备建立链接
					deviceId: context.state.deviceObj.deviceId,
					success: res => {
						console.log(res);
						console.log('断开蓝牙成功:' + res.errMsg);
						context.commit('saveIsConnect', "false")
						context.commit("saveMyDevice", {})
						resolve(res)
					},
					fail: e => {
						console.log('连接低功耗蓝牙失败，错误码：' + e.errCode);
						if (e.errCode !== 0) {
							uni.showToast({
								title: InitTypes(e.errCode),
								icon: 'none'
							})
						}
						reject(e)
					}
				});
			});
		},
		/**
		 * 订阅操作成功后需要设备主动更新特征值的 value，才会触发 uni.onBLECharacteristicValueChange 回调。
		 */
		notifyBLECharacteristicValueChange(context, data = {}) {
			return new Promise((resolve, reject) => {
				console.log(context.state.deviceObj.deviceId);
				uni.notifyBLECharacteristicValueChange({
					state: true, // 启用 notify 功能
					// 这里的 deviceId 需要已经通过 createBLEConnection 与对应设备建立链接
					deviceId: context.state.deviceObj.deviceId, //deviceId,
					// 这里的 serviceId 需要在 getBLEDeviceServices 接口中获取
					serviceId: '6e400001-b5a3-f393-e0a9-e50e24dcca9d', //serviceId,
					// 这里的 characteristicId 需要在 getBLEDeviceCharacteristics 接口中获取
					characteristicId: '6e400003-b5a3-f393-e0a9-e50e24dcca9d', //characteristicId,
					success(res) {
						console.log("notify success")
						uni.onBLECharacteristicValueChange(res => {
							console.log("listen change")
							resolve(res)
						});
					},
					fail(res) {
						reject(res)
					}
				});
			});
		},
		writeBLECharacteristicValue(context, data = {}) {
			return new Promise((resolve, reject) => {
				uni.writeBLECharacteristicValue({
					// 这里的 deviceId 需要在 getBluetoothDevices 或 onBluetoothDeviceFound 接口中获取
					deviceId: context.state.deviceObj.deviceId,
					// 这里的 serviceId 需要在 getBLEDeviceServices 接口中获取
					serviceId: '6e400001-b5a3-f393-e0a9-e50e24dcca9d', //serviceId,
					// 这里的 characteristicId 需要在 getBLEDeviceCharacteristics 接口中获取
					characteristicId: '6e400002-b5a3-f393-e0a9-e50e24dcca9d', //characteristicId,
					// 这里的value是ArrayBuffer类型
					value: data,
					success(res) {
						resolve(res)
					},
					fail(res) {
						reject(res)
						uni.showToast({
							title: '设置失败',
							icon: 'none'
						})
					}
				})
			});
		}
	}
})

export default store
