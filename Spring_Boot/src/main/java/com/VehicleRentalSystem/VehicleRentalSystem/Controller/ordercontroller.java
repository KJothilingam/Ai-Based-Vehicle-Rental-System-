package com.VehicleRentalSystem.VehicleRentalSystem.Controller;

import com.VehicleRentalSystem.VehicleRentalSystem.Model.Rental;
import com.VehicleRentalSystem.VehicleRentalSystem.Service.RentalService;
import com.VehicleRentalSystem.VehicleRentalSystem.Service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/orders")
@CrossOrigin(origins = "http://localhost:4200")
public class  ordercontroller{
    @Autowired
    private RentalService rentalService;
    @Autowired
    private UserService userService;

    @GetMapping("/user/security-deposit/{userId}")
    public ResponseEntity<?> getUserSecurityDeposit(@PathVariable Long userId) {
        try {
            double deposit = userService.getUserSecurityDeposit(userId);
            return ResponseEntity.ok(deposit);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Invalid user ID: " + userId);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }


//    @GetMapping
//    public List<Rental> getAllOrders() {
//        return rentalService.getAllOrders();
//    }
//    @GetMapping("/user/{userId}")
//    public ResponseEntity<List<Rental>> getUserOrders(@PathVariable Long userId) {
//        return ResponseEntity.ok(rentalService.getUserRentals(userId));
//    }


    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserActiveRentals(@PathVariable Long userId) {
        try {
            if (userId == null || userId <= 0) {
                return ResponseEntity.badRequest().body("Invalid user ID: " + userId);
            }
            List<Rental> rentals = rentalService.getUserActiveRentals(userId);
            return ResponseEntity.ok(rentals);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error fetching user rentals: " + e.getMessage());
        }
    }

    @GetMapping("/history/{userId}")
    public ResponseEntity<?> getUserHistory(@PathVariable Long userId) {
        try {
            if (userId == null || userId <= 0) {
                return ResponseEntity.badRequest().body("Invalid user ID: " + userId);
            }
            List<Rental> rentals = rentalService.getUserHistory(userId);
            return ResponseEntity.ok(rentals);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error fetching user history: " + e.getMessage());
        }
    }
}
