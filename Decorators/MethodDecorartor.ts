//These are the most common. They let you observe, modify, or replace a method's behavior.
//It gives you the target, the propertyKey (method name), and the descriptor (the method's configuration).

//Scenario: We want to log an alert every time someone withdraws money.

function LogTransaction(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;
  
    descriptor.value = function (...args: any[]) {
      console.log(`[LOG] Running ${propertyKey} with args: ${args}`);
      const result = originalMethod.apply(this, args);
      console.log(`[LOG] Complete. New balance: ${result}`);
      return result;
    };
  }
  
  class Vault {
    balance: number = 1000;
  
    @LogTransaction
    withdraw(amount: number) {
      this.balance -= amount;
      return this.balance;
    }
  }
  
  const myVault = new Vault();
  myVault.withdraw(200); 
  // Logs attempt, runs the original method, then logs the new balance.