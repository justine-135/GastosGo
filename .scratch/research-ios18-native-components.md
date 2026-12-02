# Research: iOS 18 Native Components in React Native / Expo

_December 2026_

---

## 1. What's New in iOS 18 (UIKit + SwiftUI)

### SwiftUI additions
Source: [Hacking with Swift – What's new in SwiftUI for iOS 18](https://www.hackingwithswift.com/articles/270/whats-new-in-swiftui-for-ios-18)

| Feature | Notes |
|---------|-------|
| **MeshGradient** | 2D gradient via a grid of positioned colors |
| **Tab / TabView rework** | New `Tab` child type with stricter syntax; better TabView for tab+sidebar combo |
| **Presented view size control** | Fine control over modal sheet detents via SwiftUI |
| **ScrollView metrics & targeting** | `onScrollGeometryChange`, scroll-to-position, idle/moving state detection |
| **Zoom transitions** | Continuity animation between source and destination views |
| **Custom container views** | `ForEach(subviewOf:)` for composing child views |
| **SF Symbols `.rotate` animation** | New preset; see SF Symbols 6 section below |
| **View protocol → `@MainActor`** | All view body/properties now implicitly main-actor |

### UIKit additions
Source: [What's new in UIKit – WWDC24](https://developer.apple.com/videos/play/wwdc2024/10118/)

| Feature | Notes |
|---------|-------|
| **UITab / UITabGroup** | New API to describe app navigation hierarchy to `UITabBarController` |
| **Zoom transition** | New fluid navigation/presentation transition |
| **SwiftUI animations in UIKit** | `UIView.animate(.spring)` now accepts SwiftUI `Animation` types |
| **UIGestureRecognizerRepresentable** | Add UIKit gesture recognizers directly into SwiftUI hierarchies |
| **Automatic trait tracking** | No more manual `traitCollectionDidChange`; UIKit records trait access and auto-invalidates |
| **UIUpdateLink** | Replaces `CADisplayLink` for periodic UI updates with better battery/perf characteristics |
| **SF Symbols new animations** | `.wiggle`, `.breathe`, `.rotate`, `.periodic`, magic replace (see below) |
| **UICanvasFeedbackGenerator** | Location-aware haptic feedback for canvas/drawing views |
| **Text highlight + Writing Tools** | `textHighlightStyle`, `textHighlightColorScheme`, inline proofreading |

---

## 2. SF Symbols 6 (iOS 18)

Source: [What's New in SF Symbols 6](https://medium.com/simform-engineering/whats-new-in-sf-symbols-6-new-features-and-stunning-animations-9b9822f04b94)

New animation presets (all require **iOS 18+**):

| Preset | Use |
|--------|-----|
| `.wiggle` | User-input feedback |
| `.breathe` | Ongoing-activity indicator |
| `.rotate` | Spinner-style rotation |
| **Magic Replace** | Smart transition between related symbols (slash on/off, badge appear/disappear) |

### React Native: `expo-symbols`

Source: [Expo Symbols docs](https://docs.expo.dev/versions/latest/sdk/symbols/)

```tsx
import { SymbolView } from 'expo-symbols';

// Basic cross-platform symbol
<SymbolView
  name={{ ios: 'star.fill', android: 'star', web: 'star' }}
  tintColor="#007AFF"
  size={35}
/>

// With animation (bounce, pulse, scale work below iOS 18)
// wiggle/breathe/rotate require iOS 18+
<SymbolView
  name={{ ios: 'bell.fill', android: 'notifications', web: 'bell' }}
  animationSpec={{ effect: { type: 'bounce' }, repeating: true }}
  tintColor="gold"
  size={35}
/>
```

> **Note:** The `animationSpec` prop maps to native `SymbolEffect` APIs. Types beyond `bounce/pulse/scale` need iOS 18 on device.

---

## 3. `@expo/ui` — Native SwiftUI Components from React

Source: [Expo UI docs](https://docs.expo.dev/versions/latest/sdk/ui/) · [Expo blog – production-ready](https://dev.to/expo/native-ui-components-from-one-import-expo-ui-is-production-ready-n0k)

As of Expo SDK 58, `@expo/ui` is production-ready. Components are **real SwiftUI on iOS** — not JS re-implementations.

### Installation

```bash
npx expo install @expo/ui
```

No native module bridging required when using Expo managed or bare workflow with `expo-modules-core`.

### Universal components (iOS + Android + Web)

Import from `@expo/ui`:

| Component | iOS Native | Usage |
|-----------|-----------|-------|
| `Switch` | SwiftUI `Toggle` | On/off settings rows |
| `Slider` | SwiftUI `Slider` | Range input |
| `Picker` | SwiftUI `Picker` (menu/wheel) | Single-select dropdown |
| `SegmentedControl` | SwiftUI `Picker(.segmented)` | Tab-style selector |
| `Button` | SwiftUI `Button` | Styled native button |
| `FieldGroup` + `Section` | SwiftUI `Form` / `Section` | Grouped settings list |
| `Row` / `Column` / `ScrollView` | SwiftUI layout containers | Layout primitives |

#### Switch example

```tsx
import { Host, Switch } from '@expo/ui';

<Host matchContents>
  <Switch
    label="Enable notifications"
    value={enabled}
    onValueChange={setEnabled}
  />
</Host>
```

#### SegmentedControl example

```tsx
import { SegmentedControl } from '@expo/ui';

<SegmentedControl
  selectedIndex={selectedIndex}
  onSelectedIndexChange={setSelectedIndex}
  values={['Weekly', 'Monthly']}
/>
```

#### Picker example

```tsx
import { Host, Row, Picker, Spacer, Text } from '@expo/ui';

<Host matchContents={{ vertical: true }} style={{ width: '100%' }}>
  <Row alignment="center" spacing={12} style={{ padding: 16 }}>
    <Text>Mode</Text>
    <Spacer flexible />
    <Picker selectedValue={mode} onValueChange={setMode} appearance="menu">
      <Picker.Item label="Savings" value="savings" />
      <Picker.Item label="Spending" value="spending" />
    </Picker>
  </Row>
</Host>
```

#### Grouped settings list (FieldGroup)

```tsx
import { Host, FieldGroup, Row, Switch, Spacer, Text } from '@expo/ui';

<Host style={{ flex: 1 }}>
  <FieldGroup>
    <FieldGroup.Section title="Preferences">
      <Row alignment="center" spacing={16}>
        <Text>Dark mode</Text>
        <Spacer flexible />
        <Switch value={darkMode} onValueChange={setDarkMode} />
      </Row>
    </FieldGroup.Section>
  </FieldGroup>
</Host>
```

### SwiftUI-only components

Import from `@expo/ui/swift-ui`:

| Component | iOS Native | Usage |
|-----------|-----------|-------|
| `BottomSheet` | SwiftUI `.sheet` | Modal from bottom |
| `ContextMenu` | SwiftUI `ContextMenu` | Long-press menu |
| `Menu` | SwiftUI `Menu` | Tap dropdown menu |
| `Button` | SwiftUI `Button` | Style modifiers (borderedProminent, etc.) |

#### BottomSheet example

```tsx
import { Host, BottomSheet, Button, Text, VStack } from '@expo/ui/swift-ui';

const [isPresented, setIsPresented] = useState(false);

<Host style={{ flex: 1 }}>
  <VStack>
    <BottomSheet
      isPresented={isPresented}
      onIsPresentedChange={setIsPresented}
      fitToContents
      anchor={<Button label="Open" onPress={() => setIsPresented(true)} />}
    >
      <Text>Sheet content</Text>
    </BottomSheet>
  </VStack>
</Host>
```

#### ContextMenu example (long-press)

```tsx
import { Host, ContextMenu, Button, Toggle } from '@expo/ui/swift-ui';

<Host style={{ flex: 1 }}>
  <ContextMenu>
    <ContextMenu.Items>
      <Button label="Share" systemImage="square.and.arrow.up" onPress={handleShare} />
      <Toggle isOn={pinned} label="Pin" systemImage="pin" onIsOnChange={setPinned} />
      <Button label="Delete" systemImage="trash" role="destructive" onPress={handleDelete} />
    </ContextMenu.Items>
    <ContextMenu.Trigger>
      {/* any view the user long-presses */}
      <Text>Long press me</Text>
    </ContextMenu.Trigger>
  </ContextMenu>
</Host>
```

#### Menu example (tap dropdown)

```tsx
import { Host, Menu, Button, Divider } from '@expo/ui/swift-ui';

<Host style={{ flex: 1 }}>
  <Menu label="More" systemImage="ellipsis.circle">
    <Button label="Edit" systemImage="pencil" onPress={handleEdit} />
    <Divider />
    <Button label="Delete" systemImage="trash" role="destructive" onPress={handleDelete} />
  </Menu>
</Host>
```

> `onPrimaryAction` on `Menu` makes single-tap trigger an action, long-press opens the menu.

---

## 4. Expo Modules API — Custom Native Modules

Source: [Expo Modules API docs](https://docs.expo.dev/bare/installing-expo-modules/)

For anything not covered by `@expo/ui`, write Swift directly with the Expo Modules API:

```swift
// ios/MyModule.swift
import ExpoModulesCore
import SwiftUI

public class MyModule: Module {
  public func definition() -> ModuleDefinition {
    Name("MyModule")
    Function("doThing") { (arg: String) -> String in
      return "processed: \(arg)"
    }
    View(MySwiftUIView.self) {
      Prop("label") { (view, label: String) in view.label = label }
    }
  }
}
```

```ts
// JS side
import { requireNativeModule } from 'expo-modules-core';
const MyModule = requireNativeModule('MyModule');
MyModule.doThing('hello');
```

---

## 5. Relevance to This Project (GastosGo)

The `ios-native-chrome` spec already chose these packages:

| Spec choice | `@expo/ui` equivalent |
|-------------|----------------------|
| `Switch` from `react-native` | `Switch` from `@expo/ui` (true SwiftUI Toggle) |
| `@react-native-segmented-control/segmented-control` | `SegmentedControl` from `@expo/ui` |
| `@expo/react-native-action-sheet` | `ContextMenu` / `Menu` from `@expo/ui/swift-ui` for in-list actions; action sheets for destructive confirmations |
| `@gorhom/bottom-sheet` → `formSheet` route | `BottomSheet` from `@expo/ui/swift-ui` is an alternative |

**Key upgrade path:** `@expo/ui` consolidates three separate dependencies (`segmented-control`, `action-sheet`, `bottom-sheet`) into one package, with real SwiftUI rendering. Worth evaluating when these packages are added.

---

## Sources

- [Hacking with Swift – What's new in SwiftUI iOS 18](https://www.hackingwithswift.com/articles/270/whats-new-in-swiftui-for-ios-18)
- [Apple WWDC24 – What's new in UIKit](https://developer.apple.com/videos/play/wwdc2024/10118/)
- [Apple WWDC24 – What's new in SwiftUI](https://developer.apple.com/videos/play/wwdc2024/10144/)
- [Expo UI docs](https://docs.expo.dev/versions/latest/sdk/ui/)
- [Expo Symbols docs](https://docs.expo.dev/versions/latest/sdk/symbols/)
- [Expo blog – expo/ui production-ready](https://dev.to/expo/native-ui-components-from-one-import-expo-ui-is-production-ready-n0k)
- [What's New in SF Symbols 6](https://medium.com/simform-engineering/whats-new-in-sf-symbols-6-new-features-and-stunning-animations-9b9822f04b94)
- [Expo Modules API – bare workflow](https://docs.expo.dev/bare/installing-expo-modules/)
