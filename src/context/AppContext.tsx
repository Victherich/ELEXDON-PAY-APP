import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

// 1. Define the PriceItem interface first
export interface PriceItem {
  id?: string | number;
  service: string;
  price: string | number;
  category?: string;
  status?: string;
  [key: string]: any;
}

// 2. Define the global context interface
interface AppContextType {
  api_url: string;
  userToken: string | null;
  setUserToken: (token: string | null) => void;
  userInfo: any | null;
  setUserInfo: (info: any | null) => void;
  user: any | null;
  setUser: (info: any | null) => void;
  logout: () => Promise<void>;
  isInitialized: boolean;
  prices: PriceItem[];
  fetchPrices: () => Promise<void>;
  setPrices: React.Dispatch<React.SetStateAction<PriceItem[]>>;
  fetchUserProfileById: () => Promise<any | null>;
  services: {
    id: string;
    title: string;
    price: number | string;
  }[];
    latestTransaction: any;
  setLatestTransaction: (info: any) => void;
}

// Create Context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider Component
export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // const api_url = "https://elexdonpay.com/api_connect"; 
    // const api_url = "https://backend-mailer-1.vercel.app/api/elexdonpay-proxi1";
    const api_url = "https://backendmailer1.echobyte.com.ng/api/elexdonpay-proxi1";
      // const api_url = "http://localhost:3001/api/elexdonpay-proxi1";  
  const [userToken, setUserTokenState] = useState<string | null>(null);
  const [userInfo, setUserInfoState] = useState<any | null>(null);
  const [user, setUserState] = useState<any | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [prices, setPrices] = useState<PriceItem[]>([]);
  const [latestTransaction, setLatestTransaction] = useState<any>(null);

  const pricePollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // console.log(latestTransaction)

  // Fetch prices from server
  // const fetchPrices = async () => {
  //   try {
  //     const response = await fetch(`${api_url}/get_prices.php`);
  //     const data = await response.json();
      
  //     if (response.ok && data.success) {
  //       setPrices(data.prices);
  //     } else {
  //       Alert.alert(
  //         'Fetch Error', 
  //         data.error || 'Could not retrieve price table.'
  //       );
  //     }
  //   } catch (error) {
  //     Alert.alert(
  //       'Connection Error', 
  //       'Unable to communicate with the server.'
  //     );
  //     console.log("Error fetching prices:", error);
  //   }
  // };


  // Fetch prices from server (polls every 3s until a success response)
  const fetchPrices = async () => {
    // Clear any existing pending retry timer to prevent duplicate polling loops
    if (pricePollTimerRef.current) {
      clearTimeout(pricePollTimerRef.current);
      pricePollTimerRef.current = null;
    }

    try {
      const response = await fetch(`${api_url}/get_prices.php`);
      const data = await response.json();

      if (response.ok && data.success) {
        setPrices(data.prices);
        // Success reached -> do not schedule another poll
        return;
      } else {
        console.log('Fetch Error:', data.error || 'Could not retrieve price table.');
      }
    } catch (error) {
      console.log('Error fetching prices:', error);
    }

    // No success response -> retry in 3 seconds
    pricePollTimerRef.current = setTimeout(() => {
      fetchPrices();
    }, 3000);
  };



  // 1. Load persisted storage on app startup
  useEffect(() => {
    const loadStoredData = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('userToken');
        const storedUserInfo = await AsyncStorage.getItem('userInfo');
        const storedUser = await AsyncStorage.getItem('user');

        if (storedToken) setUserTokenState(storedToken);
        if (storedUserInfo) setUserInfoState(JSON.parse(storedUserInfo));
        if (storedUser) setUserState(JSON.parse(storedUser));
      } catch (error) {
        console.error("Failed to load local persistence storage:", error);
      } finally {
        setIsInitialized(true);
      }
    };

    loadStoredData();
    fetchPrices(); // Automatically fetch service prices on startup
  }, []);

  
  
  useEffect(() => {
    return () => {
      if (pricePollTimerRef.current) {
        clearTimeout(pricePollTimerRef.current);
      }
    };
  }, []);



  // 2. Storage wrapper functions
  const setUserToken = async (token: string | null) => {
    setUserTokenState(token);
    try {
      if (token) {
        await AsyncStorage.setItem('userToken', token);
      } else {
        await AsyncStorage.removeItem('userToken');
      }
    } catch (error) {
      console.error("Error saving userToken:", error);
    }
  };

  const setUserInfo = async (info: any | null) => {
    setUserInfoState(info);
    try {
      if (info) {
        await AsyncStorage.setItem('userInfo', JSON.stringify(info));
      } else {
        await AsyncStorage.removeItem('userInfo');
      }
    } catch (error) {
      console.error("Error saving userInfo:", error);
    }
  };

  const setUser = async (info: any | null) => {
    setUserState(info);
    try {
      if (info) {
        await AsyncStorage.setItem('user', JSON.stringify(info));
      } else {
        await AsyncStorage.removeItem('user');
      }
    } catch (error) {
      console.error("Error saving user profile:", error);
    }
  };

  // 3. Clear storage during logout
  const logout = async () => {
    setUserTokenState(null);
    setUserInfoState(null);
    setUserState(null);
    try {
      await AsyncStorage.multiRemove(['userToken', 'userInfo', 'user']);
    } catch (error) {
      console.error("Error clearing storage during logout:", error);
    }
  };

  // 4. Fetch User Profile from Server
  const fetchUserProfileById = async () => {
    if (!userInfo?.id) {
      return null;
    }

    try {
      const response = await fetch(`${api_url}/get_user_info.php?id=${userInfo?.id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setUser(data.userInfo);
      } else {
        console.warn("Server side profile pull rejection:", data.error || "Unknown Error");
        return null;
      }
    } catch (error) {
      console.error("Network structural error while contacting database stream:", error);
      return null;
    }
  };

  useEffect(() => {
    if (!isInitialized || !userInfo?.id) return;
    fetchUserProfileById();
  }, [userInfo?.id, isInitialized]);





// //CAC MODIFICATION SERVICES
//   const services = [
//     {
//       id: 'retrieval_full',
//       title: 'Retrieval - Certificate, Status Report & MEMART',
//       price: 37000
//     },
//     {
//       id: 'retrieval_cert',
//       title: 'Retrieval - Certificate Only',
//       price: 18000
//     },
//     {
//       id: 'retrieval_status',
//       title: 'Retrieval - Status Report Only',
//       price: 11000
//     },
//     {
//       id: 'retrieval_memart',
//       title: 'Retrieval - MEMART Only',
//       price: 18000
//     },
//     {
//       id: 'change_sec',
//       title: 'Addition / Change of Company Secretary',
//       price: 19000
//     },
//     {
//       id: 'change_dir',
//       title: 'Addition / Change of Company Director',
//       price: 19000
//     },
//     {
//       id: 'edit_dir_share',
//       title: "Edit / Change of Director's or Shareholder's Details",
//       price: 19000
//     },
//     {
//       id: 'change_address',
//       title: 'Change of Company Address',
//       price: 19000
//     },
//     {
//       id: 'shareholder',
//       title: 'Addition or Removal of Shareholder',
//       price: 19000
//     }
//   ];


 const retrieval_fullPriceItem = prices.find(p => p.id === "29");
  const retrieval_certPriceItem = prices.find(p => p.id === "30");
   const retrieval_statusPriceItem = prices.find(p => p.id === "31");
    const retrieval_memartPriceItem = prices.find(p => p.id === "32");

    const change_secPriceItem = prices.find(p => p.id === "33");
  const change_dirPriceItem = prices.find(p => p.id === "34");
   const edit_dir_sharePriceItem = prices.find(p => p.id === "35");
    const change_addressPriceItem = prices.find(p => p.id === "36");
        const shareholderPriceItem = prices.find(p => p.id === "37");


        //CAC MODIFICATION SERVICES
  const services = [
    {
      id: 'retrieval_full',
      title: 'Retrieval - Certificate, Status Report & MEMART',
      price: retrieval_fullPriceItem?.price
    },
    {
      id: 'retrieval_cert',
      title: 'Retrieval - Certificate Only',
      price: retrieval_certPriceItem?.price
    },
    {
      id: 'retrieval_status',
      title: 'Retrieval - Status Report Only',
      price: retrieval_statusPriceItem?.price
    },
    {
      id: 'retrieval_memart',
      title: 'Retrieval - MEMART Only',
      price: retrieval_memartPriceItem?.price   
    },
    {
      id: 'change_sec',
      title: 'Addition / Change of Company Secretary',
      price: change_secPriceItem?.price
    },
    {
      id: 'change_dir',
      title: 'Addition / Change of Company Director',
      price: change_dirPriceItem?.price
    },
    {
      id: 'edit_dir_share',
      title: "Edit / Change of Director's or Shareholder's Details",
      price: edit_dir_sharePriceItem?.price
    },
    {
      id: 'change_address',
      title: 'Change of Company Address',
      price: change_addressPriceItem?.price
    },
    {
      id: 'shareholder',
      title: 'Addition or Removal of Shareholder',
      price: shareholderPriceItem?.price
    }
  ];


  return (
    <AppContext.Provider 
      value={{ 
        api_url, 
        userToken, 
        setUserToken, 
        userInfo, 
        setUserInfo, 
        user, 
        setUser, 
        logout, 
        isInitialized,
        prices,
        fetchPrices,
        setPrices,
        fetchUserProfileById,
        services,
        latestTransaction,
        setLatestTransaction
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

// Custom Hook
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};