
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  SafeAreaView,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "@/context/AppContext";

const AnnualReturnsSelectPage = () => {
  const router = useRouter();
  const { prices } = useApp();

  // Get prices from the AppContext
  const businessNamePriceItem = prices.find((p: any) => p.id === "21");
  const businessNamePenaltyPriceItem = prices.find((p: any) => p.id === "22");
  const companyPriceItem = prices.find((p: any) => p.id === "23");
  const companyPenaltyPriceItem = prices.find((p: any) => p.id === "24");

  // Format prices
  const formatPrice = (price: any) => {
    const numericPrice = Number(price);

    if (price === undefined || price === null || isNaN(numericPrice)) {
      return "0";
    }

    return numericPrice.toLocaleString("en-NG");
  };

  // Return options
  const returnOptions = [
    {
      id: "business_name",
      title: "Business Name",
      description: "Annual returns for sole proprietors",
      basePrice: businessNamePriceItem?.price,
      penaltyPrice: businessNamePenaltyPriceItem?.price,
      route: "/businessname-annual-return",
      icon: "briefcase-outline" as const,
    },
    {
      id: "registered_company",
      title: "Registered Company",
      description: "Annual returns for limited companies",
      basePrice: companyPriceItem?.price,
      penaltyPrice: companyPenaltyPriceItem?.price,
      route: "/company-annual-return",
      icon: "business-outline" as const,
    },
  ];

  // Navigate to selected return type
  const handleSelectReturn = (route: string) => {
    router.push(route as any);
  };

  // Back to Dashboard
  const handleBackToDashboard = () => {
    router.replace("/(tabs)/home");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.pageContainer}>
          {/* Header */}
          <View style={styles.headerSection}>
            <View style={styles.headerIconContainer}>
              <Ionicons
                name="document-text-outline"
                size={32}
                color="#2563EB"
              />
            </View>

            <Text style={styles.mainTitle}>Annual Returns</Text>

            <Text style={styles.subtitle}>
              File your Business Name or Registered Company Annual Returns
              easily.
            </Text>
          </View>

          {/* Section Heading */}
          <Text style={styles.sectionHeading}>Select Return Type</Text>

          {/* Return Options */}
          <View style={styles.gridContainer}>
            {returnOptions.map((option) => (
              <Pressable
                key={option.id}
                onPress={() => handleSelectReturn(option.route)}
                style={({ pressed }) => [
                  styles.selectionCard,
                  pressed && styles.selectionCardPressed,
                ]}
              >
                {/* Card Top */}
                <View style={styles.cardTop}>
                  <View style={styles.cardIconContainer}>
                    <Ionicons
                      name={option.icon}
                      size={26}
                      color="#2563EB"
                    />
                  </View>

                  <Text style={styles.cardTitle}>{option.title}</Text>

                  <Text style={styles.cardDescription}>
                    {option.description}
                  </Text>
                </View>

                {/* Card Bottom */}
                <View style={styles.cardBottom}>
                  <Text style={styles.basePriceText}>
                    From ₦{formatPrice(option.basePrice)}.00 / year
                  </Text>

                  <Text style={styles.penaltyPriceText}>
                    With penalty: ₦{formatPrice(option.penaltyPrice)}.00 / year
                  </Text>
                </View>

                {/* Select & Continue Button */}
                <View style={styles.actionButton}>
                  <Text style={styles.actionButtonText}>
                    Select & Continue
                  </Text>

                  <Ionicons
                    name="arrow-forward"
                    size={18}
                    color="#FFFFFF"
                  />
                </View>
              </Pressable>
            ))}
          </View>

          {/* Back to Dashboard Button */}
          <Pressable
            onPress={handleBackToDashboard}
            style={({ pressed }) => [
              styles.dashboardButton,
              pressed && styles.dashboardButtonPressed,
            ]}
          >
            <Ionicons
              name="arrow-back"
              size={20}
              color="#0B1B48"
            />

            <Text style={styles.dashboardButtonText}>
              Back to Dashboard
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AnnualReturnsSelectPage;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
    paddingTop:40
  },

  pageContainer: {
    width: "100%",
    maxWidth: 1024,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },

  // Header
  headerSection: {
    alignItems: "center",
    marginBottom: 32,
  },

  headerIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: "#DBEAFE",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  mainTitle: {
    fontSize: 30,
    fontWeight: "700",
    color: "#2563eb",
    textAlign: "center",
  },

  subtitle: {
    color: "#4B5563",
    fontSize: 15,
    marginTop: 8,
    textAlign: "center",
    lineHeight: 23,
  },

  // Section Heading
  sectionHeading: {
    fontSize: 20,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 16,
    textAlign: "center",
  },

  // Cards Container
  gridContainer: {
    width: "100%",
    maxWidth: 672,
    alignSelf: "center",
    gap: 24,
  },

  // Selection Card
  selectionCard: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 24,
    backgroundColor: "#FFFFFF",
    justifyContent: "space-between",
  },

  selectionCardPressed: {
    borderColor: "#2563EB",
    backgroundColor: "#F8FAFF",
    transform: [{ scale: 0.99 }],
  },

  // Card Top
  cardTop: {
    alignItems: "flex-start",
  },

  cardIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  cardTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },

  cardDescription: {
    color: "#4B5563",
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 16,
  },

  // Card Bottom
  cardBottom: {
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingTop: 16,
    marginTop: 16,
  },

  basePriceText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#2563EB",
  },

  penaltyPriceText: {
    fontSize: 12,
    color: "#EF4444",
    fontWeight: "500",
    marginTop: 6,
  },

  // Action Button
  actionButton: {
    width: "100%",
    marginTop: 24,
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  // Back to Dashboard
  dashboardButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginTop: 24,
    gap: 8,
  },

  dashboardButtonPressed: {
    backgroundColor: "#E2E8F0",
  },

  dashboardButtonText: {
    color: "#0B1B48",
    fontSize: 15,
    fontWeight: "600",
  },
});
