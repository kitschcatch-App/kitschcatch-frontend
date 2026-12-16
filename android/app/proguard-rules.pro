# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# react-native-config가 Class.forName으로 읽는다. 없으면 R8이 제거해 API_BASE_URL 등 환경변수가 전부 비게 된다.
-keep class com.kitschcatch.BuildConfig { *; }
