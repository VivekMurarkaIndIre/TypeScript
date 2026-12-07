//Used to listen to state changes or add metadata to a specific class property.

// Scenario: We want to ensure that a PIN code is always exactly 4 digits before it gets saved.
function SecurePin(target: any, propertyKey: string) {
    let value: string;
  
    const getter = () => value;
    const setter = (newVal: string) => {
      if (newVal.length !== 4) {
        throw new Error(`Invalid PIN. Must be exactly 4 digits.`);
      }
      value = newVal;
    };
  
    Object.defineProperty(target, propertyKey, {
      get: getter,
      set: setter,
      enumerable: true,
      configurable: true,
    });
  }
  
  class DebitCard {
    @SecurePin
    pinCode: string;
  }
  
  const card = new DebitCard();
  // card.pinCode = "123"; // Throws Error!
  card.pinCode = "1234";   // Works perfectly.