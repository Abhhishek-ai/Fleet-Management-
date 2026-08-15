export interface Shipment {
  id: string;
  customerName: string;
  origin: string;
  destination: string;
  weightTons: number;
  priority: "High" | "Medium" | "Low";
  pickupWindow: string;
  deliveryDeadline: string;
  status: "Pending Allocation" | "Vehicle Assigned" | "In Transit" | "Delivered";
}

export const shipments: Shipment[] = [
  {
    id: "SH-1041",
    customerName: "Rajasthan Textiles Ltd",
    origin: "Jodhpur",
    destination: "Jaipur",
    weightTons: 12.4,
    priority: "High",
    pickupWindow: "08:00 - 12:00",
    deliveryDeadline: "2026-08-16T18:00:00Z",
    status: "In Transit",
  },
  {
    id: "SH-1042",
    customerName: "Jaipur Artisans Corp",
    origin: "Jaipur",
    destination: "Delhi",
    weightTons: 8.5,
    priority: "Medium",
    pickupWindow: "09:00 - 13:00",
    deliveryDeadline: "2026-08-16T22:00:00Z",
    status: "In Transit",
  },
  {
    id: "SH-1043",
    customerName: "Vedic Organics Co",
    origin: "Jaipur",
    destination: "Gurgaon",
    weightTons: 15.0,
    priority: "High",
    pickupWindow: "10:00 - 14:00",
    deliveryDeadline: "2026-08-16T15:00:00Z",
    status: "In Transit",
  },
  {
    id: "SH-1044",
    customerName: "Delhi Auto Parts",
    origin: "Jodhpur",
    destination: "Delhi",
    weightTons: 18.2,
    priority: "High",
    pickupWindow: "06:00 - 10:00",
    deliveryDeadline: "2026-08-17T06:00:00Z",
    status: "In Transit",
  },
  {
    id: "SH-1045",
    customerName: "Marwar Marbles",
    origin: "Jodhpur",
    destination: "Jaipur",
    weightTons: 14.5,
    priority: "Medium",
    pickupWindow: "13:00 - 17:00",
    deliveryDeadline: "2026-08-17T12:00:00Z",
    status: "Pending Allocation",
  },
  {
    id: "SH-1046",
    customerName: "NCR Electronics Ltd",
    origin: "Delhi",
    destination: "Jodhpur",
    weightTons: 4.2,
    priority: "Low",
    pickupWindow: "14:00 - 18:00",
    deliveryDeadline: "2026-08-18T10:00:00Z",
    status: "Pending Allocation",
  },
  {
    id: "SH-1047",
    customerName: "Thar Handicrafts",
    origin: "Jodhpur",
    destination: "Delhi",
    weightTons: 6.0,
    priority: "Medium",
    pickupWindow: "08:00 - 12:00",
    deliveryDeadline: "2026-08-17T20:00:00Z",
    status: "Pending Allocation",
  },
  {
    id: "SH-1048",
    customerName: "Jaipur Footwear Co",
    origin: "Jaipur",
    destination: "Jodhpur",
    weightTons: 3.5,
    priority: "Low",
    pickupWindow: "11:00 - 15:00",
    deliveryDeadline: "2026-08-18T15:00:00Z",
    status: "Pending Allocation",
  },
  {
    id: "SH-1049",
    customerName: "Hindustan Polymers",
    origin: "Delhi",
    destination: "Jaipur",
    weightTons: 11.2,
    priority: "High",
    pickupWindow: "07:00 - 11:00",
    deliveryDeadline: "2026-08-17T09:00:00Z",
    status: "Pending Allocation",
  },
  {
    id: "SH-1050",
    customerName: "Golden Sand Stones",
    origin: "Jodhpur",
    destination: "Delhi",
    weightTons: 5.5,
    priority: "High",
    pickupWindow: "15:00 - 19:00",
    deliveryDeadline: "2026-08-17T18:00:00Z",
    status: "Pending Allocation",
  },
];
