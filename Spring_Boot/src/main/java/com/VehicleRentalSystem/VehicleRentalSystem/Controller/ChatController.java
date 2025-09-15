package com.VehicleRentalSystem.VehicleRentalSystem.Controller;

import com.VehicleRentalSystem.VehicleRentalSystem.Service.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.List;
import java.util.ArrayList;

@RestController
@RequestMapping("/chat")
@CrossOrigin(origins = "http://localhost:4200")
public class ChatController {

    @Autowired
    private ChatService chatService;

    @PostMapping("/message")
    public ResponseEntity<Map<String, Object>> message(@RequestBody Map<String, Object> body) {
        try {
            String reply = chatService.generateReply(body);
            Map<String, Object> response = new HashMap<>();
            response.put("reply", reply);
            
            // Add enhanced context and suggestions
            Map<String, Object> context = (Map<String, Object>) body.get("context");
            if (context != null) {
                String userRole = (String) context.get("userRole");
                String currentPage = (String) context.get("currentPage");
                
                // Add contextual suggestions
                response.put("suggestions", generateSmartSuggestions(userRole, currentPage));
                
                // Add navigation hints
                response.put("navigationHints", generateNavigationHints(userRole, currentPage));
                
                // Add conversation context
                response.put("context", buildResponseContext(context));
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("reply", "I apologize, but I'm experiencing technical difficulties. Please try again in a moment.");
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.ok(errorResponse);
        }
    }

    private String[] generateSmartSuggestions(String userRole, String currentPage) {
        List<String> suggestions = new ArrayList<>();
        
        // Role-based suggestions
        if ("ADMIN".equals(userRole)) {
            suggestions.addAll(List.of(
                "Manage vehicle inventory",
                "View rental reports",
                "User management",
                "System configuration"
            ));
        } else if ("RENTER".equals(userRole)) {
            suggestions.addAll(List.of(
                "Browse available vehicles",
                "Check my cart",
                "View rental history",
                "Update profile"
            ));
        } else {
            suggestions.addAll(List.of(
                "Browse vehicles",
                "Learn about pricing",
                "Create account",
                "Contact support"
            ));
        }
        
        // Page-based suggestions
        if (currentPage != null) {
            switch (currentPage) {
                case "Vehicle List":
                    suggestions.addAll(List.of("Filter by type", "Sort by price", "Check availability"));
                    break;
                case "Shopping Cart":
                    suggestions.addAll(List.of("Proceed to checkout", "Modify selection", "Save for later"));
                    break;
                case "User Profile":
                    suggestions.addAll(List.of("Update information", "Change password", "View preferences"));
                    break;
            }
        }
        
        // General conversation suggestions
        suggestions.addAll(List.of(
            "Tell me a joke",
            "What's the weather like?",
            "Explain something",
            "Help me with math"
        ));
        
        return suggestions.toArray(new String[0]);
    }

    private Map<String, Object> generateNavigationHints(String userRole, String currentPage) {
        Map<String, Object> hints = new HashMap<>();
        
        if ("RENTER".equals(userRole)) {
            hints.put("primaryActions", List.of(
                Map.of("label", "Browse Vehicles", "route", "/vehiclelist", "icon", "🚗"),
                Map.of("label", "My Cart", "route", "/cart", "icon", "🛒"),
                Map.of("label", "My Orders", "route", "/orders", "icon", "📋")
            ));
        } else if ("ADMIN".equals(userRole)) {
            hints.put("primaryActions", List.of(
                Map.of("label", "Admin Dashboard", "route", "/admin", "icon", "⚙️"),
                Map.of("label", "Manage Vehicles", "route", "/addVehicle", "icon", "🚗"),
                Map.of("label", "User Management", "route", "/renters", "icon", "👥")
            ));
        }
        
        hints.put("currentPage", currentPage);
        hints.put("availablePages", List.of(
            "/vehiclelist", "/cart", "/orders", "/history", "/profile", "/usergallery"
        ));
        
        return hints;
    }

    private Map<String, Object> buildResponseContext(Map<String, Object> context) {
        Map<String, Object> responseContext = new HashMap<>();
        
        // Add user context
        responseContext.put("userRole", context.get("userRole"));
        responseContext.put("currentPage", context.get("currentPage"));
        responseContext.put("timestamp", System.currentTimeMillis());
        
        // Add session info if available
        if (context.containsKey("sessionInfo")) {
            responseContext.put("sessionInfo", context.get("sessionInfo"));
        }
        
        return responseContext;
    }
}



