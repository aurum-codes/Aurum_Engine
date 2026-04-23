# Aurum Engine

Aurum Engine is a robust C++ Flight Booking and Management system designed with a focus on high-performance logic and clean Object-Oriented architecture. It provides a backend-ready framework for flight generation, ticket pricing, and passenger itinerary management.

## 🚀 Features

- **Dynamic Flight Generation:** Automated engine to create and manage flight routes and schedules.
- **OO Ticket System:** Implements class-based structures for Economy and Business class tickets.
- **Advanced Pricing Logic:** Utilizes polymorphism to handle varied pricing, taxes, and service fees based on ticket type.
- **Multi-Passenger Support:** Effortlessly manage bookings for multiple travelers within a single session.
- **Itinerary Generation:** Produces clean, detailed summaries including flight codes, seat details, and total costs.

## 🛠️ Tech Stack

- **Language:** C++
- **Paradigm:** Object-Oriented Programming (Inheritance, Polymorphism, Encapsulation)
- **Tools:** Standard Template Library (STL)

## 📂 Project Structure

```text
Aurum_Engine/
├── src/
│   ├── main.cpp          # System entry point
│   ├── Ticket.cpp        # Base and derived ticket implementations
│   ├── Flight.cpp        # Flight logic and data structures
│   └── Booking.cpp       # Management of passenger transactions
├── include/              # Header files (.h)
└── README.md
