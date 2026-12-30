# RacePod for iPhone
The game in `../` is copied into the app by `npm run web`. Then `npx cap sync ios` puts it in the Xcode project `ios/App/App.xcodeproj`.
Vibration: `native.src.js`. App id: `com.racepod.game` (can still be changed, until the first upload to Apple).
On a Mac: `npm ci`, then always `npm run ios` (it connects the plugins), then open `ios/App/App.xcodeproj` in Xcode.
