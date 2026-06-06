package com.sunaware

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule

class LightSensorModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext), SensorEventListener {

    private var sensorManager: SensorManager? = null
    private var lightSensor: Sensor? = null
    private var isListening = false

    override fun getName(): String = "LightSensorModule"

    // Required by React Native for event emitter compatibility
    override fun getConstants(): MutableMap<String, Any>? {
        return hashMapOf()
    }

    // Required for NativeEventEmitter on JS side
    @ReactMethod
    fun addListener(eventName: String) {
        // No-op, needed for NativeEventEmitter
    }

    // Required for NativeEventEmitter on JS side
    @ReactMethod
    fun removeListeners(count: Int) {
        // No-op, needed for NativeEventEmitter
    }

    @ReactMethod
    fun startLightSensor(promise: Promise) {
        try {
            sensorManager = reactApplicationContext.getSystemService(Context.SENSOR_SERVICE) as SensorManager
            lightSensor = sensorManager?.getDefaultSensor(Sensor.TYPE_LIGHT)

            if (lightSensor != null) {
                sensorManager?.registerListener(this, lightSensor, SensorManager.SENSOR_DELAY_NORMAL)
                isListening = true
                promise.resolve(true)
            } else {
                promise.reject("NO_SENSOR", "Sensor de luz não disponível neste dispositivo")
            }
        } catch (e: Exception) {
            promise.reject("ERROR", e.message)
        }
    }

    @ReactMethod
    fun stopLightSensor() {
        if (isListening) {
            sensorManager?.unregisterListener(this)
            isListening = false
        }
    }

    @ReactMethod
    fun isLightSensorAvailable(promise: Promise) {
        sensorManager = reactApplicationContext.getSystemService(Context.SENSOR_SERVICE) as SensorManager
        lightSensor = sensorManager?.getDefaultSensor(Sensor.TYPE_LIGHT)
        promise.resolve(lightSensor != null)
    }

    override fun onSensorChanged(event: SensorEvent?) {
        if (event?.sensor?.type == Sensor.TYPE_LIGHT) {
            val lux = event.values[0].toDouble()
            val percentage = Math.min(100.0, (lux / 10000.0) * 100.0)

            sendEvent("LightSensorData", lux, percentage)
        }
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {
        // Não usado
    }

    private fun sendEvent(eventName: String, lux: Double, percentage: Double) {
        val params = Arguments.createMap()
        params.putDouble("lux", lux)
        params.putDouble("percentage", Math.round(percentage * 10.0) / 10.0)

        reactApplicationContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(eventName, params)
    }
}