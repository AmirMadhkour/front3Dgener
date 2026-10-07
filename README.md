# 3D Image Generator – Mobile App (React Native / TypeScript)

Front end of a mobile app that lets users **capture or pick photos** to be turned into 3D content. Built with **Expo** and **TypeScript**.

## ✨ Features

- **Camera capture** with front/back camera switching (Expo Camera)
- **Photo preview** before saving
- **Local gallery**: images saved on the device and in a dedicated "3D Image Generator" album (Expo Media Library / File System)
- **Login screen** and home screen with a responsive layout for small and large devices
- Light / dark theme support

## 🛠️ Tech stack

| Area | Technologies |
|---|---|
| Framework | React Native, Expo, Expo Router |
| Language | **TypeScript** |
| Styling | NativeWind (Tailwind CSS), Expo Linear Gradient |
| Device APIs | Expo Camera, Expo Media Library, Expo File System |
| Navigation | React Navigation (bottom tabs) |

## 📁 Project structure

```
app/          # Expo Router screens (index, layout, Home, Login)
components/   # UI components (Auth, Home)
hooks/        # Theme & color-scheme hooks
constants/    # Theme constants
```

## 🚀 Getting started

```bash
npm install
npx expo start
```

Then open the app with **Expo Go** on your phone, or in an Android / iOS emulator.
