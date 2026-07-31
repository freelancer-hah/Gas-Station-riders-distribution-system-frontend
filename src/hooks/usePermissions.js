import { useAuth } from './useAuth';

export const usePermissions = () => {
  const { user } = useAuth();

  const isAdmin = user?.role === 'admin';
  const isRider = user?.role === 'rider';
  const isActive = user?.isActive;

  const can = (action) => {
    if (!isActive) return false;
    
    const permissions = {
      manageUsers: isAdmin,
      manageRiders: isAdmin,
      viewAllReports: isAdmin,
      manageInventory: isAdmin,
      verifyAccounts: isAdmin,
      createCustomer: isRider || isAdmin,
      createInvoice: isRider || isAdmin,
      recordPayment: isRider || isAdmin,
      recordExpense: isRider || isAdmin,
      viewOwnCustomers: isRider,
      viewOwnInventory: isRider,
      viewCustomers: isRider || isAdmin,
      viewSuppliers: isRider || isAdmin,
      viewInvoices: isRider || isAdmin,
      viewPayments: isRider || isAdmin,
      viewExpenses: isRider || isAdmin,
    };

    return permissions[action] || false;
  };

  return { isAdmin, isRider, isActive, can };
};