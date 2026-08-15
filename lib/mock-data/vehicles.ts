export interface Vehicle {
  id: string;
  registrationNumber: string;
  type: "Truck" | "Mini Truck" | "Van";
  capacityTons: number;
  fuelType: "Diesel" | "CNG" | "Electric";
  currentLat: number;
  currentLng: number;
  status: "Available" | "On Trip" | "Idle" | "Maintenance" | "Offline";
  currentDriver: string | null;
  currentShipmentId: string | null;
}

export const vehicles: Vehicle[] = [
  {
    id: "T01",
    registrationNumber: "RJ19GA1001",
    type: "Truck",
    capacityTons: 16,
    fuelType: "Diesel",
    currentLat: 26.2389,
    currentLng: 73.0243, // Jodhpur
    status: "Available",
    currentDriver: "Rajesh Kumar",
    currentShipmentId: null,
  },
  {
    id: "T02",
    registrationNumber: "RJ19GA2002",
    type: "Truck",
    capacityTons: 20,
    fuelType: "Diesel",
    currentLat: 26.5500,
    currentLng: 74.3000, // On Trip (between Jodhpur and Jaipur, near Ajmer)
    status: "On Trip",
    currentDriver: "Amit Singh",
    currentShipmentId: "SH-1041",
  },
  {
    id: "T03",
    registrationNumber: "DL01AB3003",
    type: "Van",
    capacityTons: 1.5,
    fuelType: "Electric",
    currentLat: 28.6139,
    currentLng: 77.2090, // Delhi
    status: "Available",
    currentDriver: "Sanjay Verma",
    currentShipmentId: null,
  },
  {
    id: "T04",
    registrationNumber: "HR55XY4004",
    type: "Mini Truck",
    capacityTons: 5,
    fuelType: "CNG",
    currentLat: 26.9124,
    currentLng: 75.7873, // Jaipur
    status: "Available",
    currentDriver: "Vikram Rathore",
    currentShipmentId: null,
  },
  {
    id: "T05",
    registrationNumber: "RJ14GB5005",
    type: "Truck",
    capacityTons: 15,
    fuelType: "Diesel",
    currentLat: 26.9800,
    currentLng: 75.9000, // On Trip (Jaipur Outskirts)
    status: "On Trip",
    currentDriver: "Manpreet Singh",
    currentShipmentId: "SH-1042",
  },
  {
    id: "T06",
    registrationNumber: "MH02CD6006",
    type: "Van",
    capacityTons: 2,
    fuelType: "Electric",
    currentLat: 26.2389,
    currentLng: 73.0243, // Jodhpur
    status: "Available",
    currentDriver: "Rahul Sharma",
    currentShipmentId: null,
  },
  {
    id: "T07",
    registrationNumber: "DL01EF7007",
    type: "Mini Truck",
    capacityTons: 4.5,
    fuelType: "CNG",
    currentLat: 28.6139,
    currentLng: 77.2090, // Delhi
    status: "Available",
    currentDriver: "Sunil Dutt",
    currentShipmentId: null,
  },
  {
    id: "T08",
    registrationNumber: "HR55ZA8008",
    type: "Truck",
    capacityTons: 18,
    fuelType: "Diesel",
    currentLat: 27.6000,
    currentLng: 76.6000, // On Trip (between Jaipur and Delhi, near Alwar)
    status: "On Trip",
    currentDriver: "Gurnam Singh",
    currentShipmentId: "SH-1043",
  },
  {
    id: "T09",
    registrationNumber: "RJ19GA9009",
    type: "Truck",
    capacityTons: 16,
    fuelType: "Diesel",
    currentLat: 26.2389,
    currentLng: 73.0243, // Jodhpur
    status: "Maintenance",
    currentDriver: null,
    currentShipmentId: null,
  },
  {
    id: "T10",
    registrationNumber: "RJ14GC0101",
    type: "Mini Truck",
    capacityTons: 6,
    fuelType: "CNG",
    currentLat: 26.9124,
    currentLng: 75.7873, // Jaipur
    status: "Available",
    currentDriver: "Pankaj Yadav",
    currentShipmentId: null,
  },
  {
    id: "T11",
    registrationNumber: "UP16AT1102",
    type: "Van",
    capacityTons: 2,
    fuelType: "Diesel",
    currentLat: 28.6139,
    currentLng: 77.2090, // Delhi
    status: "Available",
    currentDriver: "Deepak Joshi",
    currentShipmentId: null,
  },
  {
    id: "T12",
    registrationNumber: "DL03XA1203",
    type: "Truck",
    capacityTons: 22,
    fuelType: "Diesel",
    currentLat: 28.3000,
    currentLng: 76.9500, // On Trip (Gurgaon / NCR area)
    status: "On Trip",
    currentDriver: "Karan Johar",
    currentShipmentId: "SH-1044",
  },
  {
    id: "T13",
    registrationNumber: "HR55BC1304",
    type: "Mini Truck",
    capacityTons: 5,
    fuelType: "CNG",
    currentLat: 26.8500,
    currentLng: 75.7500, // Jaipur
    status: "Idle",
    currentDriver: "Mohammad Ali",
    currentShipmentId: null,
  },
  {
    id: "T14",
    registrationNumber: "RJ19GA1405",
    type: "Van",
    capacityTons: 1.8,
    fuelType: "Electric",
    currentLat: 26.2389,
    currentLng: 73.0243, // Jodhpur
    status: "Available",
    currentDriver: "Arjun Kapoor",
    currentShipmentId: null,
  },
  {
    id: "T15",
    registrationNumber: "DL01GH1506",
    type: "Truck",
    capacityTons: 15,
    fuelType: "Diesel",
    currentLat: 28.6139,
    currentLng: 77.2090, // Delhi
    status: "Available",
    currentDriver: "Ramesh Chand",
    currentShipmentId: null,
  },
];
