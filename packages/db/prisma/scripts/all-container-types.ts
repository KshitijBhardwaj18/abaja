// IMPORTANT:
// This script is used to seed all the container/shipment types.
// It is idempotent - running it multiple times will not create duplicates.

import { PrismaClient } from '../../generated/prisma';

type ContainerTypeConfig = {
	name: string;
	description: string;
};

const CONTAINER_TYPES: ContainerTypeConfig[] = [
	{ name: "1 x 20' GP", description: '20 Feet General Purpose Container' },
	{ name: "1 x 40' GP", description: '40 Feet General Purpose Container' },
	{ name: "1 x 40' HC", description: '40 Feet High Cube Container' },
	{ name: "1 x 45' HC", description: '45 Feet High Cube Container' },
	{ name: "1 x 20' OT", description: '20 Feet Open Top Container' },
	{ name: "1 x 40' OT", description: '40 Feet Open Top Container' },
	{ name: "1 x 20' FR", description: '20 Feet Flat Rack Container' },
	{ name: "1 x 40' FR", description: '40 Feet Flat Rack Container' },
	{ name: "1 x 20' RF", description: '20 Feet Reefer Container' },
	{ name: "1 x 40' RF", description: '40 Feet Reefer Container' },
	{
		name: "1 x 40' HCRF",
		description: '40 Feet High Cube Reefer Container',
	},
	{ name: 'LCL', description: 'Less than Container Load' },
	{ name: 'Air Freight', description: 'Airport to Airport Shipment' },
	{ name: 'Express Air Freight', description: 'Urgent Air Shipment' },
	{ name: 'Courier (DHL)', description: 'Door-to-Door Courier Service' },
	{ name: 'Courier (FedEx)', description: 'Door-to-Door Courier Service' },
	{ name: 'Courier (UPS)', description: 'Door-to-Door Courier Service' },
	{ name: 'Courier (Aramex)', description: 'Door-to-Door Courier Service' },
	{ name: 'Local Transport', description: 'Local Road Transportation' },
	{ name: 'Pickup (1 Ton)', description: 'Local Pickup Vehicle' },
	{ name: 'Truck (3 Ton)', description: 'Medium Truck' },
	{ name: 'Truck (7 Ton)', description: 'Heavy Truck' },
	{ name: 'Truck (10 Ton)', description: 'Heavy Truck' },
	{ name: 'Trailer (40 FT)', description: 'Container Trailer' },
	{ name: 'Flat Bed Trailer', description: 'For Machinery and Equipment' },
	{ name: 'Low Bed Trailer', description: 'For Heavy Machinery' },
];

export async function seedContainerTypes(prisma: PrismaClient): Promise<void> {
	console.log('📦 Seeding container types...');

	for (const ct of CONTAINER_TYPES) {
		const existing = await prisma.containerType.findFirst({
			where: { name: ct.name },
		});

		if (existing) {
			await prisma.containerType.update({
				where: { id: existing.id },
				data: { description: ct.description },
			});
			console.log(`  ✓ Updated container type: ${ct.name}`);
		} else {
			await prisma.containerType.create({
				data: {
					name: ct.name,
					description: ct.description,
				},
			});
			console.log(`  ✓ Created container type: ${ct.name}`);
		}
	}

	console.log('✅ Container types seeding completed!');
}

export const description = 'Seed container/shipment types';
