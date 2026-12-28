// Lets any part of the page open the booking experience, optionally with a
// service already chosen: const { openEnquiry } = useEnquiry(); openEnquiry('portrait').
import { createContext, useContext } from 'react';

export const EnquiryContext = createContext({ openEnquiry: () => {} });
export const useEnquiry = () => useContext(EnquiryContext);
