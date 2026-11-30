Data Cleaning and Transformation Methodology
Data cleaning and transformation were performed using Power Query in Microsoft Power BI to improve data consistency, accuracy and compatibility across the four education datasets.
1. Common data cleaning steps
The following transformations were applied across the four datasets.
Step	Transformation	Purpose
1	Import CSV datasets	Establish the data sources.
2	Review column quality and distribution	Identify missing values, errors and inconsistent records.
3	Rename columns	Improve readability and standardise naming conventions.
4	Standardise country names	Ensure consistent country identification.
5	Trim and standardise country codes	Improve consistency across datasets.
6	Review missing country codes	Distinguish regional aggregates from individual countries.
7	Correct data types	Ensure accurate calculations and relationships.
8	Classify geographical entities	Separate countries, territories, regions and other aggregates.
9	Create unique entity keys	Enable consistent relationships across datasets.
10	Review missing observations	Preserve valid records without introducing misleading values.
2. Common columns created or standardised
Column	Data type	Purpose
Country	Text	Standardised geographical entity name.
Country Code	Text	Country identification code.
Year	Whole number	Reporting year.
Country Type	Text	Classification of geographical entities.
Entity Key	Text	Unique identifier used for data modelling.
The Country Type and Entity Key columns were newly created, while the existing geographical and year columns were standardised.
3. Out-of-School Children (out_of_school_children)
Data cleaning steps
1.	Renamed Entity to Country and Code to Country Code.
2.	Renamed the lengthy male and female out-of-school column names.
3.	Converted male and female out-of-school population columns to whole numbers.
4.	Identified missing country codes associated with regional aggregates.
5.	Retained regional records for regional-level analysis.
6.	Identified three missing male observations and three missing female observations.
7.	Retained incomplete records rather than deleting potentially valuable country information.
8.	Calculated the total out-of-school population using available male and female observations.
9.	Classified geographical entities and generated unique entity keys.
New columns created
Column	Calculation or description
Country Type	Classification of geographical entities.
Entity Key	Country code or generated aggregate identifier.
Total Out of School	Male + Female out-of-school population, using available values.
A gender gap calculation was also used in the analysis:
Gender Gap = Female Out of School − Male Out of School
Positive values indicate higher female exclusion, while negative values indicate higher male exclusion.
4. Gender Education Gap (gender_edu_gap)
Data cleaning steps
1.	Standardised country names, country codes and reporting years.
2.	Renamed lengthy enrolment column names.
3.	Converted enrolment indicators to decimal numbers.
4.	Reviewed historical observations and unusually low enrolment values.
5.	Retained missing observations instead of replacing them with zero.
6.	Distinguished net enrolment rates from gross enrolment ratios.
7.	Retained valid tertiary gross enrolment values exceeding 100%.
8.	Calculated gender disparities across primary, secondary and tertiary education.
9.	Classified geographical entities and generated unique entity keys.
Columns renamed
Standardised column	Description
Primary Female Net Enrolment	Female primary enrolment
Primary Male Net Enrolment	Male primary enrolment
Secondary Female Net Enrolment	Female secondary enrolment
Secondary Male Net Enrolment	Male secondary enrolment
Tertiary Female Gross Enrolment	Female tertiary enrolment
Tertiary Male Gross Enrolment	Male tertiary enrolment
New columns created
Column	Calculation or description
Country Type	Geographical classification
Entity Key	Unique geographical identifier
Primary Gender Gap	Primary Female − Primary Male
Secondary Gender Gap	Secondary Female − Secondary Male
Tertiary Gender Gap	Tertiary Female − Tertiary Male
Gender gaps are expressed in percentage points (pp).
Negative value – Female disadvantage
Zero or near zero – Gender parity
Positive value – Male disadvantage
5. Basic Education Share (basic_edu_share)
Data cleaning steps
1.	Renamed geographical identification columns.
2.	Standardised country names and country codes.
3.	Renamed the formal education indicator columns.
4.	Converted education attainment indicators to decimal numbers.
5.	Reviewed percentage values for consistency.
6.	Identified countries, regions and historical geographical aggregates.
7.	Retained historical observations for trend analysis.
8.	Created geographical classifications and unique entity keys.
Columns renamed
Column	Description
No Formal Education	Percentage of the population without formal education.
Some Formal Education	Percentage of the population with some formal education.
New columns created
Column	Purpose
Country Type	Distinguishes geographical entity types.
Entity Key	Supports relationships with the entity dimension.
6. Learning-Adjusted Years of Schooling (learning_adjusted_years)
Data cleaning steps
1.	Standardised country names, country codes and reporting years.
2.	Renamed the learning-adjusted years indicator.
3.	Corrected the learning indicator data type from text to decimal number.
4.	Reviewed missing country codes.
5.	Identified countries, territories, continents, income groups and regional aggregates.
6.	Aligned geographical classifications with the other datasets.
7.	Retained valid regional and income-group observations.
8.	Generated unique entity keys to support data modelling.
Columns renamed
Column	Description
Learning_Adjusted_Years	Years of schooling adjusted for learning effectiveness.
New columns created
Column	Purpose
Country Type	Classification of geographical entities.
Entity Key	Unique geographical identifier.
7. Dimension tables created
Following data cleaning, dimension tables were created to establish a consistent data model.
Edu-Pulse data model — shared dimensions and four fact tables
Dim_Entity
Created by combining geographical identification columns from the four datasets and removing duplicate entity records.
Column	Description
Entity Key	Unique primary key
Country	Geographical entity name
Country Code	Country identification code
Country Type	Geographical classification
Validation results:
•	260 unique entity keys.
•	241 distinct geographical names.
•	Six geographical entity classifications.
•	100% valid entity keys.
•	No entity key errors or missing values.
Dim_Year
Created to provide a consistent reporting year dimension across all four datasets.
Column	Description
Year	Unique reporting year
Dim_Education_Level
Created as a disconnected dimension table to support dynamic gender enrolment analysis and education-level selection.
Education Level	Sort Order
Primary	1
Secondary	2
Tertiary	3
8. Data model relationships
Eight one-to-many relationships were established between the two shared dimension tables and the four fact tables.
•	Dim_Entity[Entity Key] → Entity Key in each fact table.
•	Dim_Year[Year] → Year in each fact table.
Single-direction filtering supports consistent analysis while preventing ambiguous relationships.

