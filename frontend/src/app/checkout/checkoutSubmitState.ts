interface CheckoutSubmitStateInput {
  formComplete: boolean;
  quoteReady: boolean;
  isQuoting: boolean;
  isProcessing: boolean;
  isSyncing: boolean;
}

export function getCheckoutSubmitState(input: CheckoutSubmitStateInput) {
  if (input.isProcessing) {
    return { disabled: true, message: 'Creating your secure payment…' };
  }
  if (input.isSyncing) {
    return { disabled: true, message: 'Updating your cart…' };
  }
  if (input.isQuoting) {
    return { disabled: true, message: 'Verifying prices and availability…' };
  }
  if (!input.formComplete) {
    return { disabled: true, message: 'Complete all required delivery details to continue.' };
  }
  if (!input.quoteReady) {
    return { disabled: true, message: 'Enter a serviceable PIN code so Shiprocket can calculate delivery.' };
  }
  return { disabled: false, message: 'PIN code, delivery charge, and total are verified by Shiprocket.' };
}
