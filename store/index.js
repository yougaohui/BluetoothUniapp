// #ifndef VUE3
import Vue from 'vue'
import Vuex from 'vuex'
Vue.use(Vuex)
const store = new Vuex.Store({
			// #endif

			// #ifdef VUE3
			import {
				createStore
			} from 'vuex'
			const store = createStore({
				// #endif
				state: {
					hasLogin: false,
					isUniverifyLogin: false,
					loginProvider: "",
					openid: null,
					testvuex: false,
					colorIndex: 0,
					colorList: ['#FF0000', '#00FF00', '#0000FF'],
					noMatchLeftWindow: true,
					active: 'componentPage',
					leftWinActive: '/pages/component/view/view',
					activeOpen: '',
					menu: [],
					univerifyErrorMsg: ''
				},
				mutations: {
					login(state, provider) {
						state.hasLogin = true;
						state.loginProvider = provider;
					},
					logout(state) {
						state.hasLogin = false
						state.openid = null
					},
					setOpenid(state, openid) {
						state.openid = openid
					},
					setTestTrue(state) {
						state.testvuex = true
					},
					setTestFalse(state) {
						state.testvuex = false
					},
					setColorIndex(state, index) {
						state.colorIndex = index
					},
					setMatchLeftWindow(state, matchLeftWindow) {
						state.noMatchLeftWindow = !matchLeftWindow
					},
					setActive(state, tabPage) {
						state.active = tabPage
					},
					setLeftWinActive(state, leftWinActive) {
						state.leftWinActive = leftWinActive
					},
					setActiveOpen(state, activeOpen) {
						state.activeOpen = activeOpen
					},
					setMenu(state, menu) {
						state.menu = menu
					},
					setUniverifyLogin(state, payload) {
						typeof payload !== 'boolean' ? payload = !!payload : '';
						state.isUniverifyLogin = payload;
					},
					setUniverifyErrorMsg(state, payload = '') {
						state.univerifyErrorMsg = payload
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
													res.devices.forEach(device => {
														if (!device.name && !device.localName) {
															return;
														};
														devices.push(device)
													});
													if (devices && devices.length > 0) {
														console.log("resolve")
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
					}

				}
			})

			export default store
