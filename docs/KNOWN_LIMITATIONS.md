# StockDex – Known Limitations

This document describes the known limitations identified during StockDex development and the final Code0-assisted source-code reviews.

## 1. Automated Testing

- The backend automated testing framework has not yet been configured.
- The backend `npm test` script currently reports that no tests are specified.
- Frontend ESLint and production build scripts are available.
- API functionality has been manually tested using Postman.

## 2. Deployment

- StockDex is currently configured for local development.
- Production deployment has not yet been completed.
- Production environment variables, API URLs and CORS settings must be configured before deployment.

## 3. Inventory Filtering

- Inventory status filtering currently applies to the records available on the current paginated page.
- Filtering across the complete inventory dataset requires further improvement.

## 4. Inventory Error Handling

- In the Products page, a failed individual inventory request may be represented as zero stock.
- Improved error handling is needed to distinguish unavailable inventory data from an actual zero-stock quantity.

## 5. Dispatch Return Synchronization

- Returning a dispatch restores the corresponding inventory quantity.
- The associated sales order's dispatched quantity and status are not updated by the current return workflow.

## 6. Fractional Quantity Validation

- Some fractional quantities below one may pass controller-level validation but fail Mongoose schema validation in sales order and dispatch operations.
- Validation should be made consistent across controllers and database schemas.

## 7. Warehouse Management

- StockDex currently maintains centralized inventory.
- Multiple warehouses and warehouse-level stock tracking are not supported in the current version.

## 8. Verification Note

These limitations were identified through source-code inspection and development reviews. Not every observation has been reproduced as a runtime failure. Further testing and business-rule validation may be required before addressing individual findings.
