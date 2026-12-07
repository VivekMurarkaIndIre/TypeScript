
//These are applied to the arguments of a method.
// They are mostly used in dependency injection frameworks to tell the system what to pass into a function.

//Scenario: Marking a parameter as required.
function RequiredParam(target: any, propertyKey: string, parameterIndex: number) {
    console.log(`Parameter at index ${parameterIndex} in ${propertyKey} is required!`);
  }
  
  class Transaction {
    transfer(@RequiredParam accountId: string, amount: number) {
      // Logic here
    }
  }