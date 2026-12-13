

// import { Tabs } from 'expo-router';
// import { Ionicons } from '@expo/vector-icons';

// export default function TabLayout() {
//   return (
//     <Tabs
//       screenOptions={{
//         headerShown: false,
//         tabBarStyle: {
//           backgroundColor: '#ffffff',
//           borderTopColor: '#e2e8f0',
//           borderTopWidth: 1,
//           height: 60, // Slightly reduced since there's no text
//           paddingBottom: 0,
//           paddingTop: 10,
//           shadowColor: '#0f172a',
//           shadowOffset: { width: 0, height: -4 },
//           shadowOpacity: 0.06,
//           shadowRadius: 8,
//           elevation: 10,
//         },
//         tabBarActiveTintColor: '#2563eb', // Active brand royal blue
//         tabBarInactiveTintColor: '#94a3b8', // Subtle gray for unselected tabs
//         tabBarShowLabel: false, // Hides the text label globally for all tabs
//       }}
//     >
//       {/* HOME TAB */}
//       <Tabs.Screen
//         name="home"
//         options={{
//           title: 'Home',
//           tabBarIcon: ({ color, focused }) => (
//             <Ionicons 
//               name={focused ? "home" : "home-outline"} 
//               size={24} // Slightly larger for an icon-only layout
//               color={color} 
//             />
//           ),
//         }}
//       />

//       {/* HISTORY TAB */}
//       <Tabs.Screen
//         name="history"
//         options={{
//           title: 'History',
//           tabBarIcon: ({ color, focused }) => (
//             <Ionicons 
//               name={focused ? "time" : "time-outline"} 
//               size={24} 
//               color={color} 
//             />
//           ),
//         }}
//       />

//       {/* PROFILE TAB */}
//       <Tabs.Screen
//         name="profile"
//         options={{
//           title: 'Profile',
//           tabBarIcon: ({ color, focused }) => (
//             <Ionicons 
//               name={focused ? "person" : "person-outline"} 
//               size={24} 
//               color={color} 
//             />
//           ),
//         }}
//       />
//     </Tabs>
//   );
// }



import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarStyle: {
          // backgroundColor: '#ffffff',
          backgroundColor: '#deefff',
          borderTopColor: '#e2e8f0',
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 0,
          paddingTop: 10,
          shadowColor: '#0f172a',
          shadowOffset: {
            width: 0,
            height: -4,
          },
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 10,
        },

        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#94a3b8',
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'time' : 'time-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'person' : 'person-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
