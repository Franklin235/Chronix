import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated as RNAnimated,
  ScrollView,
} from 'react-native';
import { Tabs, router, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const DRAWER_WIDTH = width * 0.82;

// ─── Données fictives ─────────────────────────────────────
const USER = {
  name: 'Jean Dupont',
  email: 'jean.dupont@gmail.com',
  avatar: 'J',
  progress: 67,
};

const NAV_PRINCIPAL = [
  {
    key: 'dashboard',
    label: 'Tableau de bord',
    sub: 'Vue d\'ensemble',
    emoji: '🏠',
    route: '/(main)/dashboard',
    badge: null,
  },
  {
    key: 'tasks',
    label: 'Mes tâches',
    sub: '4 en cours, 2 en retard',
    emoji: '✅',
    route: '/(main)/tasks',
    badge: 6,
  },
  {
    key: 'events',
    label: 'Événements',
    sub: '2 anniversaires ce mois',
    emoji: '🎉',
    route: '/(main)/events',
    badge: null,
  },
  {
    key: 'calendar',
    label: 'Calendrier',
    sub: 'Vue mensuelle',
    emoji: '📅',
    route: '/(main)/dashboard',
    badge: null,
  },
];

const NAV_GESTION = [
  {
    key: 'archive',
    label: 'Archive',
    sub: 'Historique complet',
    emoji: '📚',
    route: '/(main)/archive',
    badge: null,
  },
  {
    key: 'stats',
    label: 'Statistiques',
    sub: 'Rapport de progression',
    emoji: '📊',
    route: '/(main)/statistics',
    badge: null,
  },
  {
    key: 'settings',
    label: 'Paramètres',
    sub: 'Configuration du compte',
    emoji: '⚙',
    route: '/(main)/settings',
    badge: null,
  },
];

// ─── Drawer Content ───────────────────────────────────────
function DrawerContent({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();

  const NavItem = ({
    item,
    active,
  }: {
    item: typeof NAV_PRINCIPAL[0];
    active: boolean;
  }) => (
    <TouchableOpacity
      style={[styles.navItem, active && styles.navItemActive]}
      onPress={() => {
        router.push(item.route as any);
        onClose();
      }}
      activeOpacity={0.7}
    >
      <View style={[styles.navIconBox, active && styles.navIconBoxActive]}>
        <Text style={styles.navEmoji}>{item.emoji}</Text>
      </View>
      <View style={styles.navTexts}>
        <Text style={[styles.navLabel, active && styles.navLabelActive]}>
          {item.label}
        </Text>
        <Text style={styles.navSub}>{item.sub}</Text>
      </View>
      {item.badge && (
        <View style={styles.navBadge}>
          <Text style={styles.navBadgeText}>{item.badge}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.drawerRoot}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.drawerScroll}
      >
        {/* Avatar + Nom */}
        <View style={styles.drawerHeader}>
          <View style={styles.drawerAvatar}>
            <Text style={styles.drawerAvatarText}>{USER.avatar}</Text>
          </View>
          <View style={styles.drawerUserInfo}>
            <Text style={styles.drawerUserName}>{USER.name}</Text>
            <Text style={styles.drawerUserEmail}>{USER.email}</Text>
          </View>
        </View>

        {/* Progression */}
        <View style={styles.drawerProgressBlock}>
          <View style={styles.drawerProgressHeader}>
            <Text style={styles.drawerProgressLabel}>Progression du jour</Text>
            <Text style={styles.drawerProgressPct}>{USER.progress}%</Text>
          </View>
          <View style={styles.drawerProgressBg}>
            <View style={[styles.drawerProgressFill, { width: `${USER.progress}%` }]} />
          </View>
        </View>

        <View style={styles.drawerDivider} />

        {/* PRINCIPAL */}
        <Text style={styles.drawerSection}>PRINCIPAL</Text>
        {NAV_PRINCIPAL.map(item => (
          <NavItem
            key={item.key}
            item={item}
            active={pathname.includes(item.key)}
          />
        ))}

        <View style={styles.drawerDivider} />

        {/* GESTION */}
        <Text style={styles.drawerSection}>GESTION</Text>
        {NAV_GESTION.map(item => (
          <NavItem
            key={item.key}
            item={item}
            active={pathname.includes(item.key)}
          />
        ))}

        <View style={styles.drawerDivider} />

        {/* COMPTE */}
        <Text style={styles.drawerSection}>COMPTE</Text>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() => router.replace('/(auth)/login')}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={18} color="#EF4444" />
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Bouton Fermer */}
      <TouchableOpacity
        style={styles.drawerCloseBtn}
        onPress={onClose}
        activeOpacity={0.7}
      >
        <Ionicons name="arrow-back-outline" size={16} color="#E5E7EB" />
        <Text style={styles.drawerCloseText}>Fermer</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Layout principal avec Drawer custom ─────────────────
export default function MainLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: '#07071A' }}>
      {/* Tabs (contenu principal) */}
      <View style={{ flex: 1 }}>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarStyle: styles.tabBar,
            tabBarActiveTintColor: '#FFFFFF',
            tabBarInactiveTintColor: '#6B7280',
            tabBarShowLabel: true,
            tabBarLabelStyle: styles.tabLabel,
          }}
        >
          <Tabs.Screen
            name="dashboard"
            options={{
              title: 'ACCUEIL',
              tabBarIcon: ({ color }) => (
                <Text style={{ fontSize: 20 }}>🏠</Text>
              ),
            }}
          />
          <Tabs.Screen
            name="tasks"
            options={{
              title: 'TÂCHES',
              tabBarIcon: ({ color }) => (
                <Text style={{ fontSize: 20 }}>✅</Text>
              ),
            }}
          />
          <Tabs.Screen
            name="events"
            options={{
              title: 'ÉVÉNEMENTS',
              tabBarIcon: ({ color }) => (
                <Text style={{ fontSize: 20 }}>🎉</Text>
              ),
            }}
          />
          <Tabs.Screen
            name="archive"
            options={{
              title: 'ARCHIVE',
              tabBarIcon: ({ color }) => (
                <Text style={{ fontSize: 20 }}>📚</Text>
              ),
            }}

          />
          <Tabs.Screen name="settings" options={{ href: null }} />
          <Tabs.Screen name="profile" options={{ href: null }} />
          <Tabs.Screen name="edit-profile" options={{ href: null }} />
          <Tabs.Screen name="statistics" options={{ href: null }} />
          <Tabs.Screen name="add-task" options={{ href: null }} />
          <Tabs.Screen name="add-event" options={{ href: null }} />
        </Tabs>
      </View>

      {/* Overlay drawer */}
      {drawerOpen && (
        <TouchableOpacity
          style={styles.drawerOverlay}
          onPress={() => setDrawerOpen(false)}
          activeOpacity={1}
        />
      )}

      {/* Drawer panel */}
      <View
        style={[
          styles.drawerPanel,
          { transform: [{ translateX: drawerOpen ? 0 : -DRAWER_WIDTH }] },
          { paddingTop: insets.top },
        ]}
        pointerEvents={drawerOpen ? 'auto' : 'none'}
      >
        <DrawerContent onClose={() => setDrawerOpen(false)} />
      </View>

      {/* Bouton hamburger global (accessible depuis tous les écrans) */}
      {!drawerOpen && (
        <TouchableOpacity
          style={[styles.hamburgerGlobal, { top: insets.top + 16 }]}
          onPress={() => setDrawerOpen(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="menu" size={22} color="#E5E7EB" />
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────
const styles = StyleSheet.create({
  // Tab bar
  tabBar: {
    backgroundColor: '#0F0E2A',
    borderTopWidth: 1,
    borderTopColor: '#FFFFFF10',
    height: 64,
    paddingBottom: 8,
    paddingTop: 6,
  },
  tabLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: 2,
  },

  // Drawer overlay
  drawerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000000AA',
    zIndex: 10,
  },

  // Drawer panel
  drawerPanel: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: DRAWER_WIDTH,
    bottom: 0,
    backgroundColor: '#0F0E2A',
    zIndex: 20,
    borderRightWidth: 1,
    borderRightColor: '#FFFFFF10',
  },
  drawerRoot: {
    flex: 1,
  },
  drawerScroll: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 80,
    gap: 4,
  },

  // Header drawer
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
  },
  drawerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerAvatarText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  drawerUserInfo: {
    gap: 2,
  },
  drawerUserName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  drawerUserEmail: {
    fontSize: 12,
    color: '#6B7280',
  },

  // Progression drawer
  drawerProgressBlock: {
    gap: 8,
    marginBottom: 8,
  },
  drawerProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  drawerProgressLabel: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  drawerProgressPct: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6366F1',
  },
  drawerProgressBg: {
    height: 4,
    backgroundColor: '#FFFFFF15',
    borderRadius: 2,
    overflow: 'hidden',
  },
  drawerProgressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 2,
  },

  // Divider
  drawerDivider: {
    height: 1,
    backgroundColor: '#FFFFFF10',
    marginVertical: 12,
  },

  // Section label
  drawerSection: {
    fontSize: 10,
    fontWeight: '700',
    color: '#4B5563',
    letterSpacing: 1.5,
    marginBottom: 8,
    marginLeft: 4,
  },

  // Nav items
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 10,
    marginBottom: 4,
  },
  navItemActive: {
    backgroundColor: '#4F46E520',
  },
  navIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#14133A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIconBoxActive: {
    backgroundColor: '#4F46E530',
  },
  navEmoji: {
    fontSize: 18,
  },
  navTexts: {
    flex: 1,
    gap: 2,
  },
  navLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E5E7EB',
  },
  navLabelActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  navSub: {
    fontSize: 11,
    color: '#6B7280',
  },
  navBadge: {
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    minWidth: 24,
    alignItems: 'center',
  },
  navBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Logout
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#EF444415',
    borderWidth: 1,
    borderColor: '#EF444430',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginTop: 4,
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 15,
    fontWeight: '700',
  },

  // Bouton fermer drawer
  drawerCloseBtn: {
    position: 'absolute',
    bottom: 24,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#14133A',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#FFFFFF15',
  },
  drawerCloseText: {
    color: '#E5E7EB',
    fontSize: 13,
    fontWeight: '600',
  },

  // Hamburger global
  hamburgerGlobal: {
    position: 'absolute',
    left: 20,
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#14133A',
    borderWidth: 1,
    borderColor: '#FFFFFF12',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
});