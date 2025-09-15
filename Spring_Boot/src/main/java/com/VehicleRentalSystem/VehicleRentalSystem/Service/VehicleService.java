package com.VehicleRentalSystem.VehicleRentalSystem.Service;

import com.VehicleRentalSystem.VehicleRentalSystem.Model.Vehicle;
import com.VehicleRentalSystem.VehicleRentalSystem.Repository.RentalRepository;
import com.VehicleRentalSystem.VehicleRentalSystem.Repository.VehicleRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Map;
import java.util.stream.Collectors;
@Service
public class VehicleService {

    @Autowired
    private VehicleRepository repository;
    @Autowired
    private RentalRepository rentalRepository;

    public List<Vehicle> getVehiclesByIds(List<Long> ids) {
        return repository.findAllById(ids);
    }

    @Transactional
    public List<Vehicle> markVehiclesForService() {

        List<Vehicle> bikesToService = repository.findBikesForService();

        List<Vehicle> carsToService = repository.findCarsForService();

        List<Vehicle> vehiclesToService = new ArrayList<>();
        vehiclesToService.addAll(bikesToService);
        vehiclesToService.addAll(carsToService);

        if (vehiclesToService.isEmpty()) {
            return List.of();
        }
        for (Vehicle vehicle : vehiclesToService) {
            vehicle.setNeedsService(true);
            repository.save(vehicle);
        }

        return vehiclesToService;
    }

    @Transactional
    public String serviceVehicle(Long vehicleId) {
        Vehicle vehicle = repository.findById(vehicleId).orElse(null);
        if (vehicle == null) {
            return "Vehicle not found!";
        }
        if (!vehicle.isNeedsService()) {
            return "Vehicle does not require servicing!";
        }
        if ((vehicle.getType().equalsIgnoreCase("BIKE") && vehicle.getLastServiceAt() < 1500) ||
                (vehicle.getType().equalsIgnoreCase("CAR") && vehicle.getLastServiceAt() < 3000)) {
            return "Cannot service this vehicle yet! It hasn't reached the required kilometers.";
        }
        vehicle.setLastServiceAt(0);
        vehicle.setNeedsService(false);
        repository.save(vehicle);

        return "Vehicle serviced successfully!";
    }

    public List<Vehicle> findAll() {
        return repository.findAll();
    }

        public Vehicle updateVehicle(Long id, Vehicle updatedVehicle) {
            Optional<Vehicle> existingVehicleOptional = repository.findById(id);

            if (existingVehicleOptional.isPresent()) {
                Vehicle existingVehicle = existingVehicleOptional.get();

                existingVehicle.setAvailable(updatedVehicle.getAvailable());
                existingVehicle.setName(updatedVehicle.getName());
                existingVehicle.setNeedsService(updatedVehicle.isNeedsService());
                existingVehicle.setNumberPlate(updatedVehicle.getNumberPlate());
                existingVehicle.setRentalPrice(updatedVehicle.getRentalPrice());
                existingVehicle.setTotalKmsDriven(updatedVehicle.getTotalKmsDriven());
                existingVehicle.setType(updatedVehicle.getType());
                existingVehicle.setLastServiceAt(updatedVehicle.getLastServiceAt());
                existingVehicle.setImageUrl(updatedVehicle.getImageUrl());

                return repository.save(existingVehicle); // Save and return updated vehicle
            } else {
                throw new RuntimeException("Vehicle not found with ID: " + id);
            }
        }

    public boolean deleteVehicle(Long id) {
        if (!repository.existsById(id)) {
            return false;
        }

        long rentalCount = rentalRepository.countByVehicleId(id);
        if (rentalCount > 0) {
            throw new RuntimeException("Cannot delete vehicle. Active rentals exist.");
        }

        repository.deleteById(id);
        return true;
    }


    public Vehicle addVehicle(Vehicle vehicle) {
        System.out.println("Saving vehicle: " + vehicle);
        return repository.save(vehicle);
    }


    public boolean existsById(Long id) {
        return repository.existsById(id);
    }

    public void deleteById(Long id) {
        repository.deleteById(id);
    }

    public void updateVehicle(Vehicle vehicle) {
        repository.save(vehicle);
    }

    public List<Vehicle> searchVehicles(String name, String numberPlate, Integer availableCount, String sortBy) {
        Sort sort = Sort.unsorted();
        if ("name".equalsIgnoreCase(sortBy)) {
            sort = Sort.by(Sort.Direction.ASC, "name");
        } else if ("availableCount".equalsIgnoreCase(sortBy)) {
            sort = Sort.by(Sort.Direction.DESC, "availableCount");
        }

        if (name != null) {
            return repository.findByNameContainingIgnoreCase(name, sort);
        } else if (numberPlate != null) {
            return repository.findByNumberPlateContainingIgnoreCase(numberPlate, sort);
        }
        else {
            return repository.findAll(sort);
        }
    }

    // Enhanced filtering methods for AI chatbot
    public List<Vehicle> filterVehicles(Map<String, Object> filters) {
        List<Vehicle> allVehicles = repository.findAll();
        
        return allVehicles.stream()
            .filter(vehicle -> {
                // Filter by type
                if (filters.containsKey("type")) {
                    String type = (String) filters.get("type");
                    if (!vehicle.getType().equalsIgnoreCase(type)) {
                        return false;
                    }
                }
                
                // Filter by brand
                if (filters.containsKey("brand")) {
                    String brand = (String) filters.get("brand");
                    if (!vehicle.getName().toLowerCase().contains(brand.toLowerCase())) {
                        return false;
                    }
                }
                
                // Filter by availability
                if (filters.containsKey("availability")) {
                    Boolean availability = (Boolean) filters.get("availability");
                    if (availability && !vehicle.getAvailable()) {
                        return false;
                    }
                }
                
                // Filter by budget/price range
                if (filters.containsKey("budget")) {
                    Map<String, Object> budget = (Map<String, Object>) filters.get("budget");
                    double minPrice = ((Number) budget.get("min")).doubleValue();
                    double maxPrice = ((Number) budget.get("max")).doubleValue();
                    if (vehicle.getRentalPrice() < minPrice || vehicle.getRentalPrice() > maxPrice) {
                        return false;
                    }
                }
                
                return true;
            })
            .collect(Collectors.toList());
    }

    public List<Vehicle> searchVehiclesByText(String query) {
        List<Vehicle> allVehicles = repository.findAll();
        String lowerQuery = query.toLowerCase();
        
        return allVehicles.stream()
            .filter(vehicle -> 
                vehicle.getName().toLowerCase().contains(lowerQuery) ||
                vehicle.getType().toLowerCase().contains(lowerQuery) ||
                vehicle.getNumberPlate().toLowerCase().contains(lowerQuery)
            )
            .collect(Collectors.toList());
    }

    public List<Vehicle> getRecommendations(Long userId, Map<String, Object> preferences) {
        // Simple recommendation logic - can be enhanced with ML
        List<Vehicle> allVehicles = repository.findAll();
        
        // Filter by preferences if provided
        if (preferences != null && !preferences.isEmpty()) {
            return filterVehicles(preferences);
        }
        
        // Default: return available vehicles sorted by price (low to high)
        return allVehicles.stream()
            .filter(vehicle -> vehicle.getAvailable())
            .sorted((v1, v2) -> Double.compare(v1.getRentalPrice(), v2.getRentalPrice()))
            .limit(5)
            .collect(Collectors.toList());
    }

    public List<Vehicle> getAvailableVehicles() {
        return repository.findAll().stream()
            .filter(vehicle -> vehicle.getAvailable())
            .collect(Collectors.toList());
    }

    public List<Vehicle> getVehiclesByType(String type) {
        return repository.findAll().stream()
            .filter(vehicle -> vehicle.getType().equalsIgnoreCase(type))
            .collect(Collectors.toList());
    }

    public List<Vehicle> getVehiclesByBrand(String brand) {
        return repository.findAll().stream()
            .filter(vehicle -> vehicle.getName().toLowerCase().contains(brand.toLowerCase()))
            .collect(Collectors.toList());
    }

    public List<Vehicle> getVehiclesByPriceRange(double minPrice, double maxPrice) {
        return repository.findAll().stream()
            .filter(vehicle -> vehicle.getRentalPrice() >= minPrice && vehicle.getRentalPrice() <= maxPrice)
            .collect(Collectors.toList());
    }

}
