ALTER TABLE `orders` ADD `deliveryAddressId` int;--> statement-breakpoint
ALTER TABLE `products` ADD `inventory` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD CONSTRAINT `orders_deliveryAddressId_userAddresses_id_fk` FOREIGN KEY (`deliveryAddressId`) REFERENCES `userAddresses`(`id`) ON DELETE no action ON UPDATE no action;