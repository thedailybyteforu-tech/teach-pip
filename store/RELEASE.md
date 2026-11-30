# Releasing ZoomikoKids Baby

What you need (one-time):
1. **Apple Developer Program** account – $99 per year – developer.apple.com
2. **Google Play Console** account – $25 one-time – play.google.com/console
3. An **Expo** account (free) – expo.dev
4. Node.js 20+ on any computer (Windows, Mac or Linux). A Mac is **not** required:
   EAS builds the iPhone app in the cloud.

## 1. Get the code
```
git clone -b zoomiko-baby https://github.com/thedailybyteforu-tech/teach-pip zoomiko-baby
cd zoomiko-baby
npm install
npm install -g eas-cli
eas login
eas init
```

## 2. Try it on your phone first
```
eas build --profile preview --platform android
```
This gives a link to an APK to install on an Android phone. For iPhone, use
`eas build --profile preview --platform ios` and register the phone when asked.

Please test with a few real toddlers before release. Watch where they get stuck.

## 3. Build for the stores
```
eas build --profile production --platform all
```

## 4. Submit
```
eas submit --platform ios
eas submit --platform android
```
Then in App Store Connect and Play Console fill in the listing from
`store/STORE-LISTING.md`, upload `store/screenshots/`, answer the privacy questions
("no data collected") and send it for review.

## Kids-app checklist (both stores check these)
- [x] No ads, no ad identifier (AD_ID permission is blocked)
- [x] No third-party analytics
- [x] No microphone, camera, location or contacts permissions
- [x] No links out of the app or purchases in the child's area
- [x] Grown-ups' area behind a parental gate (hold for 3 seconds)
- [x] Privacy policy (PRIVACY.md)
- [ ] Background music: replace with your Suno tracks, made on a paid Suno plan
- [ ] Test on a real iPhone, iPad and Android phone
