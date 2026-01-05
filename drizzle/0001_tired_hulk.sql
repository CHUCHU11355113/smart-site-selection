CREATE TABLE `appSettings` (
	`key` varchar(255) NOT NULL,
	`value` text NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `appSettings_key` PRIMARY KEY(`key`)
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`names` json NOT NULL,
	`displayOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `categories_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `coupons` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`type` enum('fixed','percentage') NOT NULL,
	`value` decimal(10,2) NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `coupons_id` PRIMARY KEY(`id`),
	CONSTRAINT `coupons_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `orderItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orderId` int NOT NULL,
	`productId` int NOT NULL,
	`sizeId` int NOT NULL,
	`quantity` int NOT NULL DEFAULT 1,
	`unitPrice` decimal(10,2) NOT NULL,
	`selectedSpecs` json NOT NULL,
	CONSTRAINT `orderItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`prefixId` varchar(1) NOT NULL,
	`dailySequenceId` varchar(10) NOT NULL,
	`status` enum('PENDING','AUTHORIZED','CAPTURED','VOIDED','FAILED') NOT NULL DEFAULT 'PENDING',
	`totalAmount` decimal(10,2) NOT NULL,
	`discountAmount` decimal(10,2) NOT NULL DEFAULT '0.00',
	`pointsUsed` int NOT NULL DEFAULT 0,
	`paymentGatewayTxId` varchar(255),
	`iikoOrderId` varchar(255),
	`deliveryMethod` enum('pickup','delivery') NOT NULL DEFAULT 'pickup',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `orders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `productSizes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`productId` int NOT NULL,
	`names` json NOT NULL,
	`price` decimal(10,2) NOT NULL,
	`displayOrder` int NOT NULL DEFAULT 0,
	CONSTRAINT `productSizes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `productSpecifications` (
	`productId` int NOT NULL,
	`specGroupId` int NOT NULL
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`categoryId` int NOT NULL,
	`names` json NOT NULL,
	`descriptions` json NOT NULL,
	`imageUrl` varchar(500),
	`stockType` enum('INSTANT','PHYSICAL') NOT NULL DEFAULT 'INSTANT',
	`defaultTemperature` enum('Cold','Hot') NOT NULL DEFAULT 'Cold',
	`displayOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `products_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `specificationGroups` (
	`id` int AUTO_INCREMENT NOT NULL,
	`names` json NOT NULL,
	`selectionType` enum('single','multiple') NOT NULL,
	`displayOrder` int NOT NULL DEFAULT 0,
	CONSTRAINT `specificationGroups_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `specificationOptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`groupId` int NOT NULL,
	`names` json NOT NULL,
	`priceModifier` decimal(10,2) NOT NULL DEFAULT '0.00',
	`displayOrder` int NOT NULL DEFAULT 0,
	CONSTRAINT `specificationOptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userAddresses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`label` varchar(100),
	`fullAddress` text NOT NULL,
	`phoneNumber` varchar(20) NOT NULL,
	`isDefault` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `userAddresses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userCoupons` (
	`userId` int NOT NULL,
	`couponId` int NOT NULL,
	`isUsed` boolean NOT NULL DEFAULT false,
	`usedAt` timestamp
);
--> statement-breakpoint
ALTER TABLE `users` ADD `pointsBalance` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `orderItems` ADD CONSTRAINT `orderItems_orderId_orders_id_fk` FOREIGN KEY (`orderId`) REFERENCES `orders`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `orderItems` ADD CONSTRAINT `orderItems_productId_products_id_fk` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `orderItems` ADD CONSTRAINT `orderItems_sizeId_productSizes_id_fk` FOREIGN KEY (`sizeId`) REFERENCES `productSizes`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `orders` ADD CONSTRAINT `orders_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `productSizes` ADD CONSTRAINT `productSizes_productId_products_id_fk` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `productSpecifications` ADD CONSTRAINT `productSpecifications_productId_products_id_fk` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `productSpecifications` ADD CONSTRAINT `productSpecifications_specGroupId_specificationGroups_id_fk` FOREIGN KEY (`specGroupId`) REFERENCES `specificationGroups`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `products` ADD CONSTRAINT `products_categoryId_categories_id_fk` FOREIGN KEY (`categoryId`) REFERENCES `categories`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `specificationOptions` ADD CONSTRAINT `specificationOptions_groupId_specificationGroups_id_fk` FOREIGN KEY (`groupId`) REFERENCES `specificationGroups`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userAddresses` ADD CONSTRAINT `userAddresses_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userCoupons` ADD CONSTRAINT `userCoupons_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userCoupons` ADD CONSTRAINT `userCoupons_couponId_coupons_id_fk` FOREIGN KEY (`couponId`) REFERENCES `coupons`(`id`) ON DELETE cascade ON UPDATE no action;