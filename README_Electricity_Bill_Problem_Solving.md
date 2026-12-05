# Problem-Solving Practice: Electricity Bill Calculator

A beginner-friendly example that connects **problem decomposition,
pattern recognition, abstraction, algorithmic thinking, algorithms,
pseudocode, and Python code**.

------------------------------------------------------------------------

## 1. Problem Statement

A local electricity board wants a simple program to calculate a
customer's monthly electricity bill.

The program should:

1.  Ask the customer to enter their name.
2.  Ask how many electricity units they consumed.
3.  Calculate the bill using these slabs:
    -   First 100 units: ₹2 per unit
    -   Next 100 units (101--200): ₹3 per unit
    -   Above 200 units: ₹5 per unit
4.  Add a fixed meter charge of ₹50.
5.  Display the customer's name, units consumed, energy charge, meter
    charge, and total bill.

**Important:** Slab rates are progressive. This means each rate applies
only to the units inside that slab, not to all units.

### Example

If a customer uses 250 units:

-   First 100 units: 100 × ₹2 = ₹200
-   Next 100 units: 100 × ₹3 = ₹300
-   Remaining 50 units: 50 × ₹5 = ₹250
-   Energy charge = ₹200 + ₹300 + ₹250 = ₹750
-   Meter charge = ₹50
-   **Total bill = ₹800**

------------------------------------------------------------------------

## 2. Problem Decomposition

Break the large problem into smaller, manageable tasks.

  -----------------------------------------------------------------------
  Step                    Subproblem              What to do
  ----------------------- ----------------------- -----------------------
  1                       Get input               Read the customer's
                                                  name and units consumed

  2                       Validate input          Make sure units are not
                                                  negative

  3                       Calculate first slab    If units are up to 100,
                                                  multiply by ₹2

  4                       Calculate second slab   If units are between
                                                  101 and 200, charge the
                                                  first 100 at ₹2 and the
                                                  rest at ₹3

  5                       Calculate third slab    If units exceed 200,
                                                  calculate all three
                                                  slabs separately

  6                       Add fixed charge        Add ₹50 to the energy
                                                  charge

  7                       Display output          Print the bill details
  -----------------------------------------------------------------------

Decomposition helps us solve one small part at a time instead of trying
to write the entire program at once.

------------------------------------------------------------------------

## 3. Pattern Recognition

Look for similarities and repeated rules in the problem.

-   Every slab calculates a charge by multiplying units by a rate.
-   The first 100 units always cost ₹2 per unit.
-   If consumption crosses 100 units, the next slab is charged at ₹3.
-   If consumption crosses 200 units, only the units above 200 are
    charged at ₹5.
-   The fixed meter charge is always ₹50.

**Recognized pattern:** The bill is calculated in slabs. Each slab has a
unit limit and a rate.

This pattern helps us avoid applying one rate to the entire consumption.

------------------------------------------------------------------------

## 4. Abstraction

Abstraction means focusing on the information needed to solve the
problem and ignoring irrelevant details.

### Information we need

-   Customer name
-   Units consumed
-   Slab rates
-   Fixed meter charge

### Information we do not need

-   Customer's address
-   Type of electrical appliances
-   Colour of the electricity meter
-   Customer's occupation

### Simplified model

We can represent the problem using:

-   `units` --- electricity consumed
-   `energy_charge` --- cost based on slab rates
-   `meter_charge` --- fixed charge of ₹50
-   `total_bill` --- energy charge plus meter charge

The simplified formula is:

**Total Bill = Energy Charge + Meter Charge**

------------------------------------------------------------------------

## 5. Algorithmic Thinking

Algorithmic thinking means creating a clear sequence of steps that a
computer can follow.

For this problem:

1.  Start.
2.  Read the customer's name.
3.  Read the number of units consumed.
4.  If units are negative, display an error and stop.
5.  If units are less than or equal to 100, calculate the charge at ₹2
    per unit.
6.  Otherwise, if units are less than or equal to 200:
    -   Charge the first 100 units at ₹2.
    -   Charge the remaining units at ₹3.
7.  Otherwise:
    -   Charge the first 100 units at ₹2.
    -   Charge the next 100 units at ₹3.
    -   Charge the remaining units at ₹5.
8.  Add the fixed meter charge of ₹50.
9.  Display the bill details.
10. Stop.

------------------------------------------------------------------------

## 6. Algorithm

``` text
BEGIN

INPUT customer_name
INPUT units

IF units < 0 THEN
    PRINT "Invalid units"
    STOP
END IF

IF units <= 100 THEN
    energy_charge = units * 2

ELSE IF units <= 200 THEN
    energy_charge = (100 * 2) + ((units - 100) * 3)

ELSE
    energy_charge = (100 * 2) + (100 * 3) + ((units - 200) * 5)
END IF

meter_charge = 50
total_bill = energy_charge + meter_charge

PRINT customer_name
PRINT units
PRINT energy_charge
PRINT meter_charge
PRINT total_bill

END
```

------------------------------------------------------------------------

## 7. Pseudocode

Pseudocode describes the logic in simple, programming-like language
without requiring the exact syntax of a programming language.

``` text
START

DISPLAY "Enter customer name"
READ name

DISPLAY "Enter units consumed"
READ units

IF units < 0 THEN
    DISPLAY "Invalid input: units cannot be negative"
ELSE
    IF units <= 100 THEN
        energyCharge = units * 2
    ELSE IF units <= 200 THEN
        energyCharge = 200 + (units - 100) * 3
    ELSE
        energyCharge = 200 + 300 + (units - 200) * 5
    END IF

    meterCharge = 50
    totalBill = energyCharge + meterCharge

    DISPLAY name
    DISPLAY units
    DISPLAY energyCharge
    DISPLAY meterCharge
    DISPLAY totalBill
END IF

STOP
```

------------------------------------------------------------------------

## 8. Python Code

``` python
name = input("Enter customer name: ")
units = float(input("Enter electricity units consumed: "))

if units < 0:
    print("Invalid input: units cannot be negative.")
else:
    if units <= 100:
        energy_charge = units * 2

    elif units <= 200:
        energy_charge = (100 * 2) + ((units - 100) * 3)

    else:
        energy_charge = (100 * 2) + (100 * 3) + ((units - 200) * 5)

    meter_charge = 50
    total_bill = energy_charge + meter_charge

    print("\\n----- ELECTRICITY BILL -----")
    print("Customer:", name)
    print("Units consumed:", units)
    print("Energy charge: ₹", energy_charge)
    print("Meter charge: ₹", meter_charge)
    print("Total bill: ₹", total_bill)
```

------------------------------------------------------------------------

## 9. Dry Run / Trace Table

A dry run means manually following the algorithm with sample input to
check whether the logic works.

**Input:** Name = Ravi, Units = 250

  Operation             Calculation     Result
  --------------- ----------------- ----------
  First slab                100 × 2       ₹200
  Second slab               100 × 3       ₹300
  Third slab                 50 × 5       ₹250
  Energy charge     200 + 300 + 250       ₹750
  Meter charge                Fixed        ₹50
  Total bill               750 + 50   **₹800**

### Expected output

``` text
----- ELECTRICITY BILL -----
Customer: Ravi
Units consumed: 250
Energy charge: ₹ 750
Meter charge: ₹ 50
Total bill: ₹ 800
```

------------------------------------------------------------------------

## 10. Test Your Logic

Try these cases manually before running the program.

  Customer     Units   Expected energy charge   Expected total
  ---------- ------- ------------------------ ----------------
  Asha            50                     ₹100             ₹150
  Ravi           100                     ₹200             ₹250
  Kiran          150                     ₹350             ₹400
  Meena          200                     ₹500             ₹550
  Arjun          250                     ₹750             ₹800
  Sam             -5            Invalid input          No bill

Boundary cases such as 100 and 200 units are especially important
because they test where the slab changes.

------------------------------------------------------------------------

## 11. Practice Challenge

Now modify the program yourself:

1.  Add a 5% surcharge if the energy charge is more than ₹1,000.
2.  Give a 2% discount if the customer consumes fewer than 50 units.
3.  Print `"Low Consumption"` for 100 units or less.
4.  Print `"High Consumption"` for more than 200 units.
5.  Reject non-numeric input without crashing.

**Rule:** Try solving these changes yourself before asking for the
solution. Writing and debugging the logic is what builds problem-solving
ability.

------------------------------------------------------------------------

## 12. Key Concepts --- Quick Revision

  -----------------------------------------------------------------------
  Concept                 Meaning                 In this problem
  ----------------------- ----------------------- -----------------------
  Problem decomposition   Divide a big problem    Input, validation, slab
                          into smaller tasks      calculation, output

  Pattern recognition     Identify similarities   Each slab uses units ×
                          or repeated rules       rate

  Abstraction             Keep only relevant      Name, units, rates,
                          information             charges

  Algorithmic thinking    Arrange logical steps   Decide which slab
                          to solve a problem      calculation to perform

  Algorithm               Step-by-step solution   The numbered
                                                  instructions

  Pseudocode              Language-independent    The structured
                          representation of logic `IF / ELSE` steps

  Code                    Implement the logic in  Python program
                          a programming language  
  -----------------------------------------------------------------------

### Remember

-   **Decomposition:** Break it down.
-   **Pattern recognition:** Find what repeats.
-   **Abstraction:** Ignore what does not matter.
-   **Algorithmic thinking:** Plan the steps.
-   **Pseudocode:** Write the plan in a structured form.
-   **Coding:** Convert the plan into a programming language.
-   **Dry run:** Test the logic manually.

------------------------------------------------------------------------

## 13. Your Learning Checklist

-   [ ] I can explain the problem in my own words.
-   [ ] I can divide it into smaller tasks.
-   [ ] I can identify the repeated slab pattern.
-   [ ] I can identify relevant and irrelevant information.
-   [ ] I can write the algorithm without looking.
-   [ ] I can write the pseudocode.
-   [ ] I can code the solution independently.
-   [ ] I can dry-run the program for 50, 100, 150, 200, and 250 units.
-   [ ] I can explain why the program uses `if`, `elif`, and `else`.

**The goal is not just to copy the code. The goal is to understand how
to move from a problem statement to a working solution.**
