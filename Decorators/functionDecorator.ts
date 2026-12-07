// ============================================
// TYPESCRIPT DECORATORS - COMPREHENSIVE GUIDE
// ============================================

// IMPORTANT: Enable decorators in tsconfig.json:
// {
//   "compilerOptions": {
//     "experimentalDecorators": true,
//     "emitDecoratorMetadata": true,
//     "target": "ES5" or higher
//   }
// }
//
// Note: This file demonstrates the EXPERIMENTAL decorators API
// Some TypeScript versions may show type errors if using the new decorator proposal
// The code will still work at runtime with experimentalDecorators: true
// @ts-nocheck can be added to suppress type errors if needed

// ============================================
// 1. CLASS DECORATORS
// ============================================
// When to use: 
// - Adding metadata to classes
// - Modifying class constructor
// - Registering classes in dependency injection containers
// - Adding mixins or extending functionality at class level

function Logger(logString: string) {
    return function(constructor: Function) {
        console.log(`[Class Decorator] ${logString}`);
        console.log(`[Class Decorator] Class name: ${constructor.name}`);
    }
}

function WithTemplate(template: string, hookId: string) {
    return function<T extends { new(...args: any[]): { name: string } }>(originalConstructor: T) {
        return class extends originalConstructor {
            constructor(...args: any[]) {
                super(...args);
                // Note: This requires DOM environment
                // const hookEl = document.getElementById(hookId);
                // if (hookEl) {
                //     hookEl.innerHTML = template;
                //     hookEl.querySelector('h1')!.textContent = this.name;
                // }
                console.log(`[Class Decorator] Template applied: ${template}`);
            }
        }
    }
}

@Logger('Creating Person class...')
@WithTemplate('<h1>My Person Object</h1>', 'app')
class Person {
    name: string = 'Max';
    constructor() {
        console.log('Creating person...');
    }
}

// ============================================
// 2. METHOD / FUNCTION DECORATORS
// ============================================
// When to use:
// - Logging method calls
// - Performance monitoring
// - Validation before method execution
// - Caching method results
// - Adding error handling
// - Rate limiting

function Log(target: any, propertyName: string, descriptor?: PropertyDescriptor) {
    if (descriptor) {
        const method = descriptor.value;
        
        descriptor.value = function(...args: any[]) {
            console.log(`[Method Decorator] Calling method: ${propertyName}`);
            console.log(`[Method Decorator] Arguments:`, args);
            const result = method!.apply(this, args);
            console.log(`[Method Decorator] Result:`, result);
            return result;
        };
    }
}

function PerformanceMonitor(target: any, propertyName: string, descriptor?: PropertyDescriptor) {
    if (descriptor) {
        const method = descriptor.value;
        
        descriptor.value = function(...args: any[]) {
            const start = performance.now();
            const result = method!.apply(this, args);
            const end = performance.now();
            console.log(`[Performance] ${propertyName} took ${end - start}ms`);
            return result;
        };
    }
}

function Autobind(_target: any, _propertyName: string, descriptor?: PropertyDescriptor) {
    if (descriptor) {
        const originalMethod = descriptor.value;
        const adjDescriptor: PropertyDescriptor = {
            configurable: true,
            enumerable: false,
            get() {
                const boundFn = originalMethod!.bind(this);
                return boundFn;
            }
        };
        return adjDescriptor;
    }
}

class Product {
    title: string;
    price: number;

    constructor(title: string, price: number) {
        this.title = title;
        this.price = price;
    }

    @Log
    @PerformanceMonitor
    getPriceWithTax(taxRate: number): number {
        return this.price * (1 + taxRate);
    }

    @Autobind
    getInfo(): string {
        return `${this.title} - $${this.price}`;
    }
}

// ============================================
// 3. PROPERTY DECORATORS
// ============================================
// When to use:
// - Validation
// - Observing property changes
// - Adding metadata
// - Formatting values
// - Dependency injection

// Property decorator that logs when property is defined
function LogProperty(target: any, propertyName: string | symbol) {
    console.log(`[Property Decorator] Property ${String(propertyName)} defined in ${target.constructor.name}`);
}

// Property decorator that adds validation using getter/setter
function Required(target: any, propertyName: string | symbol) {
    const privateName = `_${String(propertyName)}`;
    
    Object.defineProperty(target, propertyName, {
        get: function() {
            return (this as any)[privateName];
        },
        set: function(newVal: any) {
            if (!newVal) {
                throw new Error(`[Property Decorator] ${String(propertyName)} is required!`);
            }
            (this as any)[privateName] = newVal;
        },
        enumerable: true,
        configurable: true
    });
}

function MinLength(length: number) {
    return function(target: any, propertyName: string | symbol) {
        const privateName = `_${String(propertyName)}`;
        
        Object.defineProperty(target, propertyName, {
            get: function() {
                return (this as any)[privateName];
            },
            set: function(newVal: string) {
                if (newVal.length < length) {
                    throw new Error(`[Property Decorator] ${String(propertyName)} must be at least ${length} characters`);
                }
                (this as any)[privateName] = newVal;
            },
            enumerable: true,
            configurable: true
        });
    };
}

class User {
    @Required
    @MinLength(3)
    name!: string;

    @LogProperty
    email!: string;

    constructor(name: string, email: string) {
        this.name = name;
        this.email = email;
    }
}

// ============================================
// 4. ACCESSOR DECORATORS (GETTERS/SETTERS)
// ============================================
// When to use:
// - Validating data before setting
// - Formatting data on get
// - Logging access to properties
// - Caching computed values
// - Adding computed properties

function Capitalize(target: any, propertyName: string, descriptor?: PropertyDescriptor) {
    if (descriptor && descriptor.set) {
        const setter = descriptor.set;
        
        descriptor.set = function(value: string) {
            if (typeof value === 'string') {
                setter.call(this, value.toUpperCase());
            } else {
                setter.call(this, value);
            }
        };
    }
}

function LogAccess(target: any, propertyName: string, descriptor?: PropertyDescriptor) {
    if (descriptor) {
        const getter = descriptor.get;
        const setter = descriptor.set;
        
        if (getter) {
            descriptor.get = function() {
                console.log(`[Accessor Decorator] Getting ${propertyName}`);
                return getter.call(this);
            };
        }
        
        if (setter) {
            descriptor.set = function(value: any) {
                console.log(`[Accessor Decorator] Setting ${propertyName} to`, value);
                setter.call(this, value);
            };
        }
    }
}

class Employee {
    private _salary: number = 0;
    private _fullName: string = '';

    @LogAccess
    @Capitalize
    get fullName(): string {
        return this._fullName;
    }

    set fullName(value: string) {
        this._fullName = value;
    }

    @LogAccess
    get salary(): number {
        return this._salary;
    }

    set salary(value: number) {
        if (value < 0) {
            throw new Error('[Accessor Decorator] Salary cannot be negative');
        }
        this._salary = value;
    }
}

// ============================================
// 5. PARAMETER DECORATORS
// ============================================
// When to use:
// - Validation of function parameters
// - Dependency injection (Angular, NestJS)
// - Adding metadata about parameters
// - Type checking at runtime
// - Logging parameter values

// Note: Parameter decorators are executed when the method is defined, not when called
// They receive: target, propertyKey, parameterIndex
// They're commonly used with metadata reflection (requires reflect-metadata package)

// Removed - using ParameterLog instead

// Parameter decorator example
// Note: Parameter decorators execute at class definition time, not runtime
// They receive: (target, propertyKey, parameterIndex)
// They're commonly used with metadata reflection (requires reflect-metadata package)

function ParameterLog(target: any, propertyKey: string | symbol | undefined, parameterIndex: number) {
    console.log(`[Parameter Decorator] Parameter at index ${parameterIndex} in ${String(propertyKey)}`);
}

// Method decorator that validates parameters (alternative approach)
function RequiredParam(target: any, propertyName: string | symbol | undefined, descriptor?: PropertyDescriptor) {
    // This acts as a method decorator that validates all parameters
    if (descriptor) {
        const method = descriptor.value;
        descriptor.value = function(...args: any[]) {
            // Validate that all parameters are provided
            for (let i = 0; i < args.length; i++) {
                if (args[i] === undefined || args[i] === null) {
                    throw new Error(`[Parameter Validation] Parameter at index ${i} is required in ${String(propertyName)}`);
                }
            }
            return method!.apply(this, args);
        };
    }
}

class Calculator {
    // Parameter decorators can be applied to constructor or method parameters
    // They execute at class definition time
    // Note: Some TypeScript configurations may not support parameter decorators on method parameters
    // They work best with constructors and in frameworks like Angular/NestJS
    
    constructor(
        @ParameterLog baseValue: number
    ) {
        console.log(`Base value: ${baseValue}`);
    }

    // Alternative: Use method decorator for parameter validation
    @RequiredParam
    add(a: number, b: number): number {
        return a + b;
    }

    @RequiredParam
    greet(name: string, message: string): string {
        return `${message}, ${name}!`;
    }
}

// ============================================
// 6. DECORATOR FACTORY WITH MULTIPLE DECORATORS
// ============================================
// Combining multiple decorators for powerful functionality

function ReadOnly(target: any, propertyName: string, descriptor?: PropertyDescriptor) {
    if (descriptor) {
        descriptor.writable = false;
    }
}

function Enumerable(value: boolean) {
    return function(target: any, propertyName: string, descriptor?: PropertyDescriptor) {
        if (descriptor) {
            descriptor.enumerable = value;
        }
    };
}

class Config {
    apiKey: string = 'secret-key';

    @Log
    @PerformanceMonitor
    @ReadOnly
    connect(): void {
        console.log('Connecting to API...');
    }

    @Enumerable(false)
    @ReadOnly
    getSecret(): string {
        return 'top-secret';
    }
}

// ============================================
// USAGE EXAMPLES
// ============================================

console.log('\n=== Class Decorator Example ===');
const person = new Person();

console.log('\n=== Method Decorator Example ===');
const product = new Product('Laptop', 1000);
const price = product.getPriceWithTax(0.1);
console.log(`Price with tax: $${price}`);

console.log('\n=== Property Decorator Example ===');
try {
    const user = new User('John Doe', 'john@example.com');
    console.log(`User created: ${user.name}`);
} catch (error) {
    console.error(error);
}

console.log('\n=== Accessor Decorator Example ===');
const employee = new Employee();
employee.fullName = 'jane smith';
employee.salary = 50000;
console.log(`Employee: ${employee.fullName}, Salary: $${employee.salary}`);

console.log('\n=== Parameter Decorator Example ===');
const calc = new Calculator();
const sum = calc.add(5, 3);
console.log(`Sum: ${sum}`);
const greeting = calc.greet('Alice', 'Hello');
console.log(`Greeting: ${greeting}`);

// ============================================
// WHEN TO USE EACH DECORATOR TYPE
// ============================================
/*
CLASS DECORATORS:
- Use when you need to modify or extend the entire class
- Framework-level functionality (Angular, NestJS)
- Dependency injection setup
- Mixin patterns
- Example: @Component, @Injectable, @Controller

METHOD DECORATORS:
- Use for cross-cutting concerns on methods
- Logging, caching, performance monitoring
- Authorization checks (@Authorize, @RequireAuth)
- Transaction management
- Retry logic
- Example: @Get, @Post, @Cache, @Log

PROPERTY DECORATORS:
- Use for validation and data transformation
- Observing property changes
- Adding metadata to properties
- Formatting/parsing values
- Example: @Column, @Required, @Min, @Max

ACCESSOR DECORATORS:
- Use when you need to intercept get/set operations
- Validation before setting
- Formatting on getting
- Computed properties
- Change notifications
- Example: @Computed, @Watch

PARAMETER DECORATORS:
- Use for dependency injection (Angular, NestJS)
- Parameter validation
- Type checking at runtime
- Adding metadata about parameters
- Example: @Inject, @Param, @Query, @Body

DECORATOR EXECUTION ORDER:
1. Parameter decorators (bottom to top)
2. Method/Property/Accessor decorators (bottom to top)
3. Class decorators (bottom to top)
*/
