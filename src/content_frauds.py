# Fraud Lab analysis for the forty ways of embezzlement (KA 2.8.21).
# Every field below is OUR writing. Layers are kept apart on purpose:
#   mech  - our reading of the fraudulent mechanism (interpretation of the Sanskrit phrase)
#   modern- how a similar risk arises in a modern organisation (comparison only)
#   proc  - the modern process that is vulnerable
#   weak  - the control weakness that makes it possible
#   rec   - a modern control recommendation (prevent / detect)
#   principle - how the ancient provision compares with a modern internal-control principle
#   hist  - our assessment of historical control coverage in Chapters V-XII
#   level - 'direct'  : a cited provision speaks to this very mechanism
#           'inferred': a cited provision plausibly reaches it, by our reading
#           'none'    : no specific control in the chapters; only general inquiry reaches it
#   risk  - modern risk category used by the Lab's filter

RISKS = {
  'timing': 'Timing and cut-off',
  'skim': 'Skimming and under-reporting',
  'fict': 'Fictitious or inflated entries',
  'disb': 'Unauthorised or diverted payments',
  'class': 'Misclassification',
  'asset': 'Substitution and valuation',
  'charge': 'Overcharging and extortion',
  'works': 'Payroll and works',
  'measure': 'Weights and measures',
}

F = {}
def f(n, risk, level, mech, modern, proc, weak, rec, principle, hist):
    F[n] = dict(risk=risk, level=level, mech=mech, modern=modern, proc=proc, weak=weak, rec=rec, principle=principle, hist=hist)

f(1, 'timing', 'inferred',
  "Revenue that was realised early is entered in the books late. Between the two dates the officer holds the money and can use it.",
  "A cashier banks a customer's payment days after receiving it and uses the money in between, or a team holds back receipts at year-end so they fall into the next period.",
  "Cash receipts and posting to accounts receivable; period-end revenue cut-off.",
  "The person who receives the money also decides when it is posted, and nobody compares the date of receipt with the date of entry.",
  "Prevent: payments go straight to a bank account or lockbox, and the receipt is time-stamped at the point of collection. Detect: daily deposit reconciliation, a report of receipt-to-posting lag, and cut-off testing of entries around period end.",
  "The ancient fix is frequency: accounts are checked daily, every five days, fortnightly and so on (KA 2.7.30), which shortens the window. The modern equivalent is the timeliness and cut-off assertion, enforced by system timestamps rather than by inspection.",
  "Frequent checking (C-09) narrows how long receipts can be held. The text does not say how the true date of realisation was proved, so this works only where some other record fixes that date. Moving officers between posts (C-24, Ch. IX) would also expose money held back.")
f(2, 'timing', 'inferred',
  "Revenue that fell due later is shown as realised first. Read with no. 1, this is how a hidden shortfall is covered: today's receipts fill the hole left by an earlier one.",
  "Lapping: payment from customer B is applied to customer A's account to hide that A's earlier payment was stolen. The same trick is used to pull next quarter's revenue into this quarter to meet a target.",
  "Cash application to customer accounts; revenue recognition at period end.",
  "The same clerk collects cash and applies it to accounts, with no independent match of remittance advice to the invoice it pays. The clerk never takes leave, so the chain is never broken.",
  "Prevent: automatic matching of each remittance to its invoice, and cash application kept apart from cash handling. Detect: customer statements and confirmations, an ageing review for accounts that keep being paid late, and mandatory leave or rotation for collectors.",
  "Kautilya's answer to an officer who conceals is to move him: departments get many heads and no permanent tenure (KA 2.9.31, 2.9.35). That is the modern principle of job rotation and mandatory vacation, which is the classic detector of lapping.",
  "Periodic checks (C-09) and rotation of officers (C-24, Ch. IX) both reach this. Neither is described as aimed at lapping; the link is ours.")
f(3, 'skim', 'direct',
  "What could be collected is not collected. The officer lets a payer off, typically for a private consideration, and the loss is reported as unrecoverable.",
  "A tax inspector or credit controller does not raise a bill, or writes a receivable off as bad debt, in return for a kickback from the debtor.",
  "Billing completeness; collections and bad-debt write-offs.",
  "Nobody compares what should have been billed with what was billed, and write-offs are approved by the person who manages the account.",
  "Prevent: write-offs above a threshold need independent approval, with written reasons. Detect: reconcile billing to contracts, meters or registers of taxpayers, and run variance analysis of actual against expected collections by area and officer.",
  "The revenue estimate (karaṇīya) drawn up for every place and activity (KA 2.6.14) is in effect a budget-to-actual control, close to the modern completeness assertion tested through expectations.",
  "The revenue estimate (C-04) shows where actual collection falls short of what was expected, and income vouched to source and payer (C-10) tests the claim that nothing could be collected.")
f(4, 'charge', 'direct',
  "What should not be collected is collected: taking money from those who owe nothing, or more than is due. The excess is kept or used for favour.",
  "Officials demanding fees that do not exist, collecting tax from exempt persons, or staff adding unauthorised charges to a customer's bill.",
  "Fee schedules and charging at the point of service.",
  "Payers do not know the official rate and receive no receipt, so the excess leaves no trace in the books.",
  "Prevent: a published tariff, prices locked in the system, and a receipt for every payment. Detect: a complaints channel, mystery shopping, and comparison of receipts per payer with the tariff.",
  "The text relies on the people wronged: the inquiry is proclaimed and those who suffered loss are compensated (KA 2.8.24–25). The modern parallel is a customer complaints and redress channel, a detective control that works only if payers know their rights.",
  "Public proclamation with compensation (C-15) speaks to this directly: the victims are the evidence. Income vouched to source and payer (C-10) adds a check on who paid and why.")
f(5, 'skim', 'direct',
  "What was collected is shown as not collected: the receipt is taken but never entered.",
  "Skimming: a cashier takes a cash sale without ringing it up, or a car-park attendant pockets fees and issues no ticket.",
  "Cash sales and counter collections.",
  "There is no independent record of the transaction when it happens, so the books cannot miss what they never saw.",
  "Prevent: every sale must produce a numbered receipt or a POS record, collection points are cashless where possible, and CCTV covers the counter. Detect: compare expected revenue with throughput (tickets against traffic counts, covers against food costs).",
  "Sealed books and balances, presented by officers kept apart so they cannot agree a story (KA 2.7.17), resemble the segregation of duties and independent confirmation that modern auditors rely on.",
  "The revenue estimate (C-04) shows the shortfall against expectation; sealed books with officers held apart (C-07) stops collusion at audit. Ch. IX adds accountants, writers and receivers of balances who work alongside the superintendent (C-23).")
f(6, 'fict', 'direct',
  "What was not collected is shown as collected: fictitious revenue, often to earn credit or to cover an earlier shortfall on paper.",
  "Booking fake sales or invoices to meet targets, or a field agent reporting collections never made to earn commission.",
  "Revenue recognition and sales reporting.",
  "Revenue is recognised without cash or external evidence behind it.",
  "Prevent: revenue is recognised only against a contract, delivery evidence and payment terms. Detect: confirm receivables with customers, reconcile revenue to cash, and review manual entries and credit notes after period end.",
  "Counting the sealed balance against the sealed books (KA 2.7.17–19) is the existence test: revenue claimed must be present as money. Modern audit tests the same occurrence assertion by confirmation.",
  "Sealed books and balances (C-07), income vouched to payer and receiver (C-10) and the rewarded informer (C-16) all reach a receipt that never existed. Working with receivers of balances (C-23, Ch. IX) adds a witness.")
f(7, 'fict', 'inferred',
  "A small collection is shown as large. Ch. IX promises position and honour to the officer who brings in as ordered or more (KA 2.9.9), which gives a motive to inflate.",
  "A manager overstates collections or sales in a performance report to earn a bonus, or inflates recovery figures in a turnaround.",
  "Performance reporting tied to incentive pay.",
  "Incentives are paid on figures the officer reports, not on money reconciled to the bank.",
  "Prevent: pay incentives on reconciled cash, not self-reported figures, with clawback clauses. Detect: reconcile reported collections to bank receipts and investigate results far above peers.",
  "The text punishes a gap between balance and books eightfold (KA 2.7.19). Modern practice ties incentive pay to verified results. Both rest on one idea: rewards must follow verified figures.",
  "Matching the balance to the books (C-08) exposes inflated books, because the money is not there. Income vouched to source and payer (C-10) tests who actually paid.")
f(8, 'skim', 'direct',
  "A large collection is shown as small: partial skimming, where part of a real receipt is recorded and the rest kept.",
  "Under-ringing: a cashier records a lower amount than the customer paid, or a toll operator records a lorry as a car.",
  "Point-of-sale pricing and classification.",
  "The customer gets no receipt, or nobody checks the amount recorded against what was charged.",
  "Prevent: the customer must receive a receipt, and prices come from the system. Detect: analyse the ratio of volume to revenue, make surprise cash counts, and compare officers handling similar traffic.",
  "Like no. 3, this meets the revenue estimate (KA 2.6.14) and the count of the balance (KA 2.7.18). Modern analytics does the same thing with more data points.",
  "The revenue estimate (C-04) reveals a pattern of low receipts. Matching the balance to the books (C-08) catches it only if the skimmed money is still in the cash box.")
f(9, 'class', 'direct',
  "One thing is collected and another recorded: payment taken in better coin or goods, recorded as worse, and the difference kept.",
  "Receiving payment in a strong currency and recording it in a weaker one at an invented rate, or receiving grade-A goods and booking them as grade B.",
  "Multi-currency receipts; goods received and graded.",
  "Nobody independently verifies the form and quality of a payment when it arrives.",
  "Prevent: capture the payment instrument and currency from the bank feed, take FX rates from the system, and have an independent inspector grade goods on receipt. Detect: compare exchange rates and grade mixes with market benchmarks.",
  "The Examiner of Coins certifies coin before the stores accept it (KA 2.5.10), an assay control at intake. Today it would be called independent verification at the point of receipt.",
  "Coin certification (C-02) is the direct historical control. Vouching income to source (C-10) is a backstop. A coin-examiner also works alongside each superintendent (C-23, Ch. IX).")
f(10, 'class', 'direct',
  "Collected from one source and recorded as from another, so one payer's account looks settled while another's dues stay open or vanish.",
  "Misapplying customer payments to the wrong accounts, sometimes to favour a debtor, or booking revenue to the wrong branch or segment to manipulate performance.",
  "Cash application, customer master data and segment reporting.",
  "Payer master data is weak and allocation is manual, so the source of a receipt can be edited.",
  "Prevent: unique payer references and automated matching; master-data changes under dual control. Detect: statements to every payer, and review of reallocation entries.",
  "The record-books list rates, customs and rules by region, village and corporation (KA 2.7.2). That is master data: each receipt can be checked against what that source owes.",
  "Record-books of rates and rules (C-05) and income vouched to its source (C-10) together test whether the stated source is the real one.")
f(11, 'disb', 'direct',
  "What should be paid is not paid. The money set aside for the payee is withheld, used or kept.",
  "Employee tax or pension deductions that are never remitted to the authority, or supplier payments recorded as due but deliberately held while the cash is diverted.",
  "Accounts payable and statutory remittances.",
  "Obligations are not tracked against payments, and payees have no channel to complain.",
  "Prevent: a payables ledger with due-date payment runs. Detect: reconcile remittances to statutory returns, confirm with payees, and give suppliers and staff a hotline.",
  "Vouching expenditure to who ordered, who delivered and who received (KA 2.7.32) makes the payee a witness. That is the modern principle of third-party confirmation.",
  "Expenditure vouched to the receiver (C-11) catches a payment that the receiver never got.")
f(12, 'disb', 'direct',
  "What should not be paid is paid: a payment with no entitlement behind it.",
  "Payments to ghost vendors, duplicate invoices paid twice, or payments with no contract or approval.",
  "Procure-to-pay and vendor master data.",
  "Vendors are not validated at onboarding and payments do not require a matched order and approval.",
  "Prevent: verify vendors at onboarding, require a three-way match of order, receipt and invoice, and use an approval matrix. Detect: duplicate-payment analytics, and review of new or rarely used vendors.",
  "The record-books hold the grants, lands and wages due to royal servants (KA 2.7.2), a list of entitlements against which a payment can be tested. A modern vendor and payroll master file plays the same role.",
  "Record-books of grants (C-05), vouching of expenditure (C-11) and the rewarded informer (C-16) all reach a payment without entitlement.")
f(13, 'timing', 'inferred',
  "Payment is not made on time. The officer holds the payable, earning on the float or holding out for a bribe before releasing it.",
  "A clerk delays supplier payments or refunds and asks for 'speed money', or holds funds in a personal account until the due date.",
  "Accounts payable scheduling.",
  "When to pay is left to the clerk, and nobody watches the ageing of payables.",
  "Prevent: automated payment runs on the due date, and a vendor portal that shows status. Detect: review payable ageing against agreed terms, and analyse complaints about late payment.",
  "Daily, five-day and fortnightly checks (KA 2.7.30) bring delays to light. Modern controls go further by removing the discretion over timing.",
  "Periodic checks (C-09) can reveal a payment held past its date. The text does not set payment terms, so 'on time' must be read from other records.")
f(14, 'timing', 'inferred',
  "Payment is made out of time, usually early: an advance that favours the payee, or a payment pushed into a period it does not belong to.",
  "Paying a favoured supplier early in exchange for a kickback, or spending budget at year-end ('use it or lose it') by prepaying next year's costs.",
  "Payables, prepayments and period-end close.",
  "The system does not stop payments before their due date, and prepayments are expensed at once.",
  "Prevent: block payment before the due date without approval, and keep a prepayments ledger. Detect: cut-off testing of payments near period end, and analysis of early-payment patterns by vendor.",
  "Same logic as no. 13: frequent accounting checks (KA 2.7.30) bring timing to light. The modern principle is cut-off.",
  "Periodic checks (C-09) reach it if the due date is on record.")
f(15, 'fict', 'direct',
  "A small payment is shown as large, and the difference between the recorded and the actual payment is kept.",
  "A padded expense claim, or a supplier payment recorded at more than the bank actually paid, with the difference diverted.",
  "Expense reimbursement and accounts payable.",
  "The amount recorded is not matched to the bank debit or to the payee's receipt.",
  "Prevent: take payment amounts from the bank file, not manual entry, and require receipts for expenses. Detect: bank reconciliation by payee and amount, and a sample audit of expense claims.",
  "When books show more paid out than left the treasury, the balance is larger than the books say. The count of the balance against the books (KA 2.7.18–19) finds it. That is a reconciliation control.",
  "Balance matched to books (C-08) and expenditure vouched to the receiver (C-11) both apply.")
f(16, 'disb', 'direct',
  "A large payment is shown as small: an overpayment to an accomplice is hidden, or a payment is shown below the level that would draw scrutiny.",
  "Recording a payment below an approval threshold while the bank pays more, or hiding an overpayment to a related party.",
  "Accounts payable approval limits.",
  "Recorded and actual amounts are not reconciled, and limits are applied to the recorded figure only.",
  "Prevent: the approval limit is enforced on the bank payment itself. Detect: bank-to-ledger reconciliation, and analytics on amounts clustering just below thresholds.",
  "The count of the balance (KA 2.7.18) shows a shortfall when more left than was written. Today that is the bank reconciliation.",
  "Balance matched to books (C-08) and expenditure vouched to the receiver (C-11) apply.")
f(17, 'disb', 'inferred',
  "One thing is paid and another recorded as paid: payment in kind of lower quality than the record shows.",
  "Issuing lower-grade food rations or materials to beneficiaries while the record shows the standard grade.",
  "In-kind disbursement and benefit distribution.",
  "The recipient does not confirm what was actually received.",
  "Prevent: recipients acknowledge the item and grade, and an independent party samples quality at the point of distribution. Detect: recipient feedback and surveys.",
  "Vouching expenditure to the receiver (KA 2.7.32) and questioning each person in the chain separately (KA 2.8.22) both turn the recipient into a witness. The modern principle is independent confirmation.",
  "Expenditure vouched to the receiver (C-11) and separate questioning (C-14) reach it. The text does not say that quality was checked at the point of payment.")
f(18, 'disb', 'direct',
  "Paid to one person and recorded as paid to another. The real payee is an accomplice; the books name a legitimate one.",
  "A payee's bank details are changed by an insider so a genuine vendor's payment goes to a fraudster's account, or a ghost employee is paid under a real name.",
  "Vendor and employee master data; payment processing.",
  "Bank-detail changes are not verified, and the payee name is not matched to the account holder.",
  "Prevent: verify bank-detail changes by calling back on a known number, under dual control of master data, with account-name matching. Detect: report on changed bank details, and check where several payees share one account.",
  "Questioning the store-keeper, recorder, receiver, payer and others one by one (KA 2.8.22) is a separate-interview technique that modern fraud investigators still use.",
  "Expenditure vouched to the receiver (C-11) and separate questioning (C-14) apply directly, because the named payee will deny receipt.")
f(19, 'skim', 'direct',
  "What was delivered into the treasury is shown as not delivered, and the goods disappear before they enter the books.",
  "Stock received at the warehouse is never booked in and is removed, or a cash deposit is received and not recorded.",
  "Goods receiving and inbound logistics.",
  "Receiving and recording are done by the same person, and supplier deliveries are not reconciled.",
  "Prevent: a goods-received note tied to the order, and receiving separated from recording. Detect: reconcile supplier delivery notes and statements, and run cycle counts.",
  "A stores record that can be answered 'even a hundred years back' (KA 2.5.22) is a perpetual inventory. Sealed balances presented apart (KA 2.7.17) add segregation.",
  "The stores record (C-03) and sealed books with officers held apart (C-07) apply. The receiver of balances working beside the superintendent (C-23, Ch. IX) adds a witness at delivery.")
f(20, 'fict', 'direct',
  "What was not delivered is shown as delivered, which lets a payment go out for goods that never arrived.",
  "A false goods-received note, raised with a supplier's collusion, triggers payment for an undelivered consignment, or phantom inventory is booked.",
  "Goods receiving and the three-way match.",
  "A receipt can be recorded without anyone physically checking the goods.",
  "Prevent: an independent receiving dock with blind receiving (counts entered without seeing the order quantity). Detect: inventory counts, and analysis of receipts with no later usage.",
  "The same stores record and sealed balances apply (KA 2.5.22, 2.7.17). The rewarded informer (KA 2.8.29) adds the modern whistle-blower channel.",
  "The stores record (C-03), sealed balances (C-07) and the informer (C-16) apply, with C-23 as a witness at the point of delivery.")
f(21, 'disb', 'direct',
  "Forest produce enters the stores though its price was never paid. The supplier is cheated, and the price recorded as paid is kept.",
  "Small suppliers or farmers deliver produce, the books show them as paid, and the money is diverted; or suppliers are pressured into unpaid deliveries.",
  "Procurement from small or informal suppliers.",
  "Payment evidence is internal only, and the supplier has no practical way to complain.",
  "Prevent: pay suppliers directly into their own accounts, with no cash intermediaries. Detect: supplier statements and confirmations, a supplier hotline, and spot checks with growers.",
  "This is the case the public proclamation was made for: those who suffered loss come forward and are compensated (KA 2.8.24–25). The modern equivalent is external confirmation backed by a redress channel.",
  "Public proclamation (C-15) fits directly, since the unpaid supplier is the complainant. Experts examining goods at receipt (C-01) and the balance vouched to its container and guard (C-12) confirm that the goods did arrive.")
f(22, 'fict', 'direct',
  "The price is paid but the goods never enter the stores.",
  "Paying for goods or services never received, often to a colluding or fictitious supplier.",
  "Procure-to-pay.",
  "Payment is released without independent confirmation of receipt.",
  "Prevent: a three-way match of order, goods-received note and invoice, with receiving done by someone other than the buyer. Detect: stock counts, and reviews of vendors whose deliveries never show up in usage.",
  "Experts receive goods into the stores (KA 2.5.8), and the balance is vouched to the article, amount, container and guard (KA 2.7.33). That is receiving inspection plus a physical count.",
  "Receiving inspection (C-01) and the physical count of the balance (C-12) apply.")
f(23, 'class', 'none',
  "Goods held together are shown as dispersed. Our reading: stock that is really in one place is recorded as spread across many, so no single count can reveal a shortfall.",
  "Inventory shown as split across several warehouses or 'in transit', so a count at any one site cannot be reconciled to the total.",
  "Multi-location inventory and stock transfers.",
  "Locations are counted at different times and transfers in transit are not reconciled.",
  "Prevent: transfers posted only on confirmed dispatch and receipt. Detect: simultaneous counts or controlled cycle counts across sites, ageing of in-transit stock, and reconciliation at each location.",
  "Ch. IX requires the head of each department to report income and expenditure 'in detail and in the aggregate' (KA 2.9.19). That is close to the modern rule that a summary must reconcile to its detail.",
  "No provision in Chapters V–VIII targets this. Only the general questioning of everyone in the chain (C-14) would surface it. Ch. IX's report in detail and aggregate (C-22) is the closest specific control, and the link is ours.")
f(24, 'class', 'none',
  "Dispersed goods are shown as held together: scattered stocks are reported as one consolidated figure, which hides losses at individual sites.",
  "Consolidated reporting nets gains at one location against losses at another, so a site-level theft never appears.",
  "Consolidation and management reporting.",
  "Only totals are reviewed, and netting is allowed.",
  "Prevent: report by location, with no netting of shortages against surpluses. Detect: drill-down review, and analytics on site-level variances.",
  "Again, reporting in detail and in the aggregate (KA 2.9.19) is the textual analogue of disaggregated reporting.",
  "As with no. 23, Chapters V–VIII give only general questioning (C-14). Ch. IX's report in detail and aggregate (C-22) reaches it, by our reading.")
f(25, 'asset', 'direct',
  "A high-value article is exchanged for a low-value one; the official keeps the valuable article and leaves a cheaper one in its place.",
  "Asset swapping: new laptops replaced by old ones, a genuine gem in a vault replaced by a replica, or premium stock replaced by seconds.",
  "Custody of high-value assets.",
  "Assets are not uniquely identified or independently graded, so a swap leaves the count unchanged.",
  "Prevent: tag serial numbers, photograph and certify valuables at intake, and use dual custody. Detect: periodic verification against tags and certificates, and an independent re-grading sample.",
  "Experts examine goods on receipt (KA 2.5.8), and Ch. XI lists the excellences and blemishes by which gems are judged (KA 2.11.33–34). That is independent valuation at intake, the basis of any later check.",
  "Receiving inspection (C-01), the balance vouched to article and characteristics (C-12), public proclamation (C-15) and Ch. XI's expert examination of precious articles (C-25) all apply.")
f(26, 'asset', 'direct',
  "A low-value article is exchanged for a high-value one: the state gives something valuable and receives something cheap, as in an inflated barter or trade-in.",
  "Buying inferior goods at a premium price from a related party, or accepting an overvalued trade-in.",
  "Procurement, barter and trade-ins.",
  "Nobody values what the organisation receives independently, and related parties are not screened.",
  "Prevent: independent valuation, competitive quotes, and declarations of related parties. Detect: price benchmarking, and review of transactions with connected suppliers.",
  "The same expert examination at receipt (KA 2.5.8, 2.11.1) governs what comes in. The modern principle is independent valuation and conflict-of-interest control.",
  "C-01, C-12, C-15 and Ch. XI's C-25 apply, as for no. 25.")
f(27, 'charge', 'inferred',
  "The price is raised: state goods are sold above the fixed price and the excess kept, or purchases are booked at an inflated price.",
  "Staff overcharge customers above list price and pocket the difference, or buyers accept inflated supplier prices in return for kickbacks.",
  "Pricing and price-master maintenance.",
  "Price lists are not enforced by the system and price exceptions are not reviewed.",
  "Prevent: a system-enforced price master, with changes under dual control. Detect: price variance reports, and complaints from customers who see the list price.",
  "Here the text relies on the people overcharged to come forward (KA 2.8.24–25). It works only if buyers know the official price.",
  "Only the public proclamation (C-15) reaches it. The chapters do not describe a price check at the point of sale, so coverage depends on complaints.")
f(28, 'skim', 'direct',
  "The price is lowered: state goods are sold cheap to an accomplice for a side payment, or recorded at a lower price than was received.",
  "Unauthorised discounts to friends or related parties, or assets sold for scrap below their value.",
  "Sales discounts and disposal of assets.",
  "Discount authority is not controlled, and disposals are not competitively priced.",
  "Prevent: discount limits enforced by role, and disposals by auction or tender. Detect: margin analytics by salesperson, and review of disposals to related parties.",
  "The revenue estimate (KA 2.6.14) sets what each activity should yield, so a run of low prices shows up as a shortfall.",
  "The revenue estimate (C-04) and public proclamation (C-15) apply.")
f(29, 'timing', 'direct',
  "The year is made to disagree with its months: the intercalary month is ignored or double-counted, so wages or revenue for a whole month are claimed or hidden.",
  "An extra payroll run in a year (a '13th period'), or a manipulated fiscal calendar, such as an extra week in a 53-week year, that books an additional period of revenue or cost.",
  "Period close and payroll calendar.",
  "The fiscal calendar is not fixed centrally and the number of periods is not reconciled.",
  "Prevent: a locked fiscal calendar shared by all systems. Detect: reconcile the count of payroll runs and periods, and test whether costs per period are reasonable.",
  "A fixed works-year of 354 days ending at the Āṣāḍha full moon, with a separate bureau for the intercalary month (KA 2.7.6–8), is a fixed fiscal calendar with a separately accounted 'period 13'. This is one of the closest ancient-modern matches in the chapters.",
  "The fixed works-year (C-06) is a preventive control aimed squarely at this method. Periodic checks (C-09) are a backstop.")
f(30, 'timing', 'direct',
  "The month is made to disagree with its days: daily wages or rations are claimed for more days than the month had.",
  "Timesheets or per-diem claims for more days than the calendar allows, or a trip claimed as longer than travel records show.",
  "Attendance, time-keeping and travel claims.",
  "Claims are not validated against the calendar or against independent travel records.",
  "Prevent: the system validates days claimed against the calendar. Detect: match claims to travel bookings and attendance logs.",
  "The text fixes the works-year at 354 days (KA 2.7.6). The modern counterpart is reference data that cannot be overridden.",
  "The fixed works-year (C-06) and periodic checks (C-09) apply.")
f(31, 'class', 'direct',
  "False account of the source: a receipt is attributed to the wrong source of revenue, for example a fine booked as a toll.",
  "Booking a loan or capital injection as operating revenue, or disguising the origin of funds by misdescribing their source.",
  "Classification of receipts and revenue presentation.",
  "Receipts carry no source documents and coding rules are not enforced.",
  "Prevent: source documents for every receipt, and account-coding rules with mandatory fields. Detect: review of large or unusual receipts and their supporting papers.",
  "The record-books and the seven 'bodies' of income (KA 2.6.1–9, 2.7.2) define which source pays what. Testing a receipt against them is a classification control.",
  "Record-books of rates and rules (C-05) and income vouched to its source (C-10) apply.")
f(32, 'class', 'direct',
  "False account of the head: income or expenditure is posted to the wrong head (āyamukha or vyayaśarīra), which hides an overspend or creates room to divert money.",
  "Miscoding expenses: operating costs capitalised, personal expenses booked to marketing, or spending moved between budget lines to avoid scrutiny.",
  "General-ledger coding and budget control.",
  "Coding is free text, and reclassifications are not reviewed.",
  "Prevent: chart-of-accounts validation and mandatory cost centres. Detect: review of reclassification journals, and budget-against-actual analysis by line.",
  "The heads of income (KA 2.6.10) and the bodies of expenditure (KA 2.6.11) are a chart of accounts. The record-books (KA 2.7.2) hold it.",
  "Record-books (C-05), vouching to source (C-10) and Ch. IX's report in detail and aggregate (C-22) apply.")
f(33, 'works', 'direct',
  "False account of the workmen: more workers, or higher wages, are recorded than were employed or paid.",
  "Ghost employees on the payroll, or inflated muster rolls on a public-works site.",
  "Payroll and site attendance.",
  "HR and payroll are not segregated, and attendance is not verified independently.",
  "Prevent: independent or biometric attendance, and payroll separated from HR records. Detect: headcount audits, checks for duplicate bank accounts, and site visits.",
  "Ch. IX tells the king to know 'the worker ... the outlay and the profit' of each work (KA 2.9.4), and punishes an officer by the days of work and wages lost (KA 2.9.18). These are operational monitoring and accountability for labour cost.",
  "Expenditure vouched (C-11), spies on departments (C-13), the informer (C-16) and Ch. IX's inspection of the worker and outlay (C-21) apply.")
f(34, 'works', 'direct',
  "False account of the work done: completion is claimed for work not done, or more work is recorded than was carried out.",
  "A contractor bills for incomplete milestones, percentage-of-completion is inflated, or a road exists only on paper.",
  "Capital projects and milestone payments.",
  "No independent party certifies progress before payment.",
  "Prevent: independent engineer certification before each milestone payment. Detect: site inspections with dated photographs, and comparison of claimed progress with materials used.",
  "Inspecting each officer's work, place, time, outlay and profit (KA 2.9.2–4) is the text's version of project monitoring and independent verification of completion.",
  "C-11, C-13, C-16 and Ch. IX's inspection (C-21) apply.")
f(35, 'fict', 'direct',
  "False sum-total: the individual entries may be right but the total is wrong, and the difference disappears.",
  "Deliberate footing errors in a spreadsheet, or manual top-side adjustments so that a summary no longer equals its detail.",
  "Spreadsheet-based reporting and consolidation.",
  "Totals are typed in rather than computed, and summaries are not reconciled to the detail.",
  "Prevent: system-generated totals, and protected formulas. Detect: re-footing and cross-footing tests, reconciliation of detail to summary, and review of top-side journals.",
  "Reporting 'in detail and in the aggregate' (KA 2.9.19) is exactly the check that catches a false total. Modern audits re-foot the same way.",
  "The revenue estimate's grand total (C-04), spies (C-13) and Ch. IX's report in detail and aggregate (C-22) apply. C-22 is the most specific.")
f(36, 'asset', 'direct',
  "False account of quality (varṇa: colour, grade, fineness): the record overstates or understates the grade of goods or metal.",
  "Misreporting gold purity, or recording premium stock where lower-grade stock is held, so the difference in value can be diverted.",
  "Inventory valuation and quality assurance.",
  "There is no independent assay or quality test.",
  "Prevent: independent assay or testing with certificates at intake. Detect: re-test samples periodically, and compare grade mix with sales.",
  "Vouching the balance to its 'characteristics' (KA 2.7.33) and Ch. XI's lists of excellences and blemishes (KA 2.11.33–34) amount to grading standards and independent assay.",
  "The balance vouched to article and characteristics (C-12) applies. Ch. XI's intake examination (C-25) acts earlier, at the stored stage, so in this simulation it cannot catch a misstatement made later in the records.")
f(37, 'asset', 'direct',
  "False price: goods are entered at a price different from the real one, which inflates the value of stock or of a purchase.",
  "Inventory valued at an inflated cost, or purchases booked at a price above the contract.",
  "Pricing master data and inventory valuation.",
  "Prices are entered by hand, not taken from contracts or price lists.",
  "Prevent: prices drawn from the purchase order or price master, with tolerances. Detect: price variance reports, and benchmarking against market prices.",
  "The record-books keep 'price, quality, weight, measure' of goods (KA 2.7.2), which gives a reference price against which an entry can be tested.",
  "Record-books (C-05) and expenditure vouching (C-11) apply.")
f(38, 'measure', 'direct',
  "False weighing: goods are weighed with a false balance or false weights, and the difference is kept.",
  "A tampered weighbridge at grain procurement or scrap sales, or short-weighted goods.",
  "Weighing at receipt or dispatch.",
  "Scales are not certified or sealed, and the operator weighs alone.",
  "Prevent: certified, sealed and calibrated scales that record weight automatically. Detect: independent re-weighing samples, and reconciliation of weights in against weights out.",
  "Vouching the balance to its 'amount' and 'container' (KA 2.7.33) is a physical count. The text treats weights and measures separately in Book II, Chapter XIX, which is outside this site's scope.",
  "The physical count (C-12) and public proclamation (C-15) apply. The detailed rules on weights (KA 2.19) are outside the chapters covered here.")
f(39, 'measure', 'direct',
  "False measuring: grain, liquids or cloth are measured with a false measure.",
  "Fuel pumps calibrated to dispense short, or land and cloth measured with a doctored scale.",
  "Measurement-based billing and dispensing.",
  "Meters are not certified, and meter totals are not reconciled to stock.",
  "Prevent: certified and sealed meters. Detect: reconcile meter totals to tank dips or stock, and make surprise calibration checks.",
  "The same physical count (KA 2.7.33) applies. Modern legal metrology is the developed form of the same idea.",
  "C-12 and C-15 apply, as for no. 38.")
f(40, 'measure', 'direct',
  "False containers: the vessel used to store or measure is not the standard size, or its own weight is misstated.",
  "Under-filled packs, or a tare weight recorded wrongly, so the net quantity is overstated.",
  "Packaging, tare and net-weight control.",
  "Containers are not standardised, and tare weights are not verified.",
  "Prevent: standard containers with recorded tare. Detect: net-weight sampling, and tare re-checks.",
  "The balance is vouched explicitly to its 'container' (bhājana) (KA 2.7.33). This is among the most literal matches between a fraud and a control in the text.",
  "The physical count of the balance with its container (C-12) is a direct match. Public proclamation (C-15) is a backstop.")

# Rationale for each control: why it is relevant, its limits.
C = {}
def c(id, why, limits):
    C[id] = dict(why=why, limits=limits)
c('C-01', "Goods are received through bureaus of experts in each line, so their kind, quantity and condition are checked before they become the treasury's responsibility.", "It checks what arrives, not what was paid for it, and it depends on the experts being independent of the supplier.")
c('C-02', "No coin enters the stores until the Examiner of Coins certifies it, so payment in bad or substituted coin is stopped at the door.", "It covers coin only. Goods and grain need their own examination (C-01).")
c('C-03', "The stores record lets the Director of Stores answer for receipts, expenditure and balance years later, so a delivery that was hidden or invented can be traced.", "A record is only as good as the first entry: a delivery never recorded leaves nothing to trace unless another record (a supplier's, a payer's) contradicts it.")
c('C-04', "The revenue estimate fixes what each place and activity should yield, so collections that fall short stand out.", "It shows that something is wrong, not what. It also needs a realistic estimate; an estimate set low hides the theft.")
c('C-05', "The record-books hold rates, rules, customs, grants and prices for each region and group, so an entry can be checked against what was due.", "Master data has to be kept up to date, and whoever maintains it is a risk in turn.")
c('C-06', "A fixed works-year with the intercalary month in its own bureau leaves no room to add or drop a month.", "It prevents calendar fraud only. Days within a month still need checking (C-09).")
c('C-07', "Sealed books and sealed balances are brought in by officers kept apart, so they cannot agree a story or adjust one to fit the other.", "It works at the yearly audit; it does not stop theft during the year, and it assumes the seals cannot be forged.")
c('C-08', "The balance is counted against the books and any gap is charged to the superintendent eightfold, so books that disagree with cash are exposed and costly.", "A theft recorded consistently in both books and balance (for example a fictitious payment) leaves no gap to find.")
c('C-09', "Accounts are checked by the day, five days, fortnight, month, four months and year, which shortens the time money can be held or entries delayed.", "Frequent checks find timing gaps only where the true date of a transaction is evidenced somewhere else.")
c('C-10', "Each item of income is vouched to its source, payer, the person who caused payment, the recorder and the receiver, so a false receipt has to fool several people.", "Collusion among the people named defeats it, which is why the separate questioning of KA 2.8.22 matters.")
c('C-11', "Each payment is vouched to who ordered, who delivered and who received it, so the receiver becomes a witness.", "A fictitious receiver (a ghost) can be named; the check relies on the receiver being real and reachable.")
c('C-12', "The balance is vouched to article, characteristics, amount, container and guard, which is a physical count with descriptions.", "It catches what is missing or wrongly described at count time, not losses already written off as legitimate.")
c('C-13', "Departments work under spies, so concealed conduct can be observed.", "It is unsystematic and depends on the observer. The text itself says officers' ways are as hard to see as fish drinking water (KA 2.9.33).")
c('C-14', "Everyone in the chain, from store-keeper to receiver, is questioned one by one, so their stories can be compared.", "It is an investigation, not a routine check; it starts only once suspicion exists.")
c('C-15', "The inquiry is proclaimed and those wronged are compensated, which turns victims into informants.", "It reaches only frauds that have an outside victim who knows they were wronged.")
c('C-16', "An informer who proves the charge gets a share, and is protected from reprisal.", "False accusations are possible, and the text punishes an informer who fails to prove the case (KA 2.8.31).")
c('C-17', "Co-receivers, sureties and dependants bear the loss, which gives everyone around the officer a reason to watch him.", "It deters; it does not detect, so it is not mapped to any method in the simulation.")
c('C-18', "Fines follow the offence and great benefit is honoured, a balance of deterrence and incentive.", "It deters only; it catches nothing by itself.")
c('C-19', "Officers are matched to the work and must be answerable, so the right person, with something to lose, holds each post.", "A selection control: it shapes who is tempted, not what is detected.")
c('C-20', "The king looks to the treasury first and knows the causes of its depletion, which is a fraud risk assessment.", "It sets priorities; it is not itself a check on any transaction.")
c('C-21', "The king is to know the worker, office, place, time, work, outlay and profit of every undertaking, an operational review that tests claims about labour and work done.", "The text admits that officers' concealed ways are hard to see (KA 2.9.34), and inspection relies on spies to confirm (KA 2.9.12).")
c('C-22', "The head of each department reports the real nature of the work and its income and expenditure in detail and in aggregate, so a total can be traced to its parts.", "A report is only as honest as its author; it needs C-21 and the audit of Ch. VII to test it.")
c('C-23', "Superintendents work alongside accountants, writers, coin-examiners, receivers of balances and supervisors, so no transaction is handled alone.", "Several people can collude, which the text anticipates: their assistants are to spy on the accountants (KA 2.9.30).")
c('C-24', "Departments have many heads and no permanent tenure, and officers are moved between works, so schemes that need continuity (such as lapping) break down.", "Rotation costs expertise, and the text keeps honest officers permanently in place (KA 2.9.36), which re-creates the risk for them.")
c('C-25', "The Superintendent of the Treasury receives precious articles while presiding over bureaus of experts, who judge them by listed excellences and blemishes.", "The lists describe quality; they do not set a scoring rule or a price. Valuation still depends on the experts.")
