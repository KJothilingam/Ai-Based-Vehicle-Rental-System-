package com.VehicleRentalSystem.VehicleRentalSystem.Service;

import com.VehicleRentalSystem.VehicleRentalSystem.Model.Vehicle;
import com.VehicleRentalSystem.VehicleRentalSystem.Repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ChatService {

    @Autowired
    private VehicleRepository vehicleRepository;

    @Value("${openai.api.key}")
    private String apiKey;

    @Value("${openai.model:gpt-4o-mini}")
    private String model;

    private final RestTemplate restTemplate = new RestTemplate();

    public String generateReply(Map<String, Object> requestBody) {
        try {
            String userMessage = (String) requestBody.get("message");
            List<Map<String, Object>> messages = (List<Map<String, Object>>) requestBody.get("messages");

            // Get vehicle context for AI
            String vehicleContext = buildVehicleContext();

            // Build the system prompt
            String systemPrompt = buildAdvancedSystemPrompt(vehicleContext);

            // Prepare the request to OpenAI
            Map<String, Object> request = new HashMap<>();
            request.put("model", model);
            request.put("messages", buildMessages(systemPrompt, messages));
            request.put("temperature", 0.7);
            request.put("max_tokens", 800);
            request.put("top_p", 0.9);
            request.put("frequency_penalty", 0.1);
            request.put("presence_penalty", 0.1);

            // Make the API call
            String url = "https://api.openai.com/v1/chat/completions";
            Map<String, String> headers = new HashMap<>();
            headers.put("Authorization", "Bearer " + apiKey);
            headers.put("Content-Type", "application/json");

            // For now, return a fallback response
            return generateAdvancedFallbackReply(userMessage);

        } catch (Exception e) {
            return generateAdvancedFallbackReply((String) requestBody.get("message"));
        }
    }

    private String buildAdvancedSystemPrompt(String vehicleContext) {
        return "You are an advanced AI assistant integrated into a vehicle rental platform. You are capable of engaging in intelligent conversations on any topic while also providing specialized assistance for vehicle rentals and website navigation.\n\n" +
               "**Your Core Capabilities:**\n" +
               "1. **General Conversation**: You can discuss any topic - technology, science, entertainment, current events, personal advice, etc.\n" +
               "2. **Vehicle Rental Expertise**: Specialized knowledge about vehicles, rentals, pricing, and policies\n" +
               "3. **Website Navigation**: Smart guidance to help users navigate the platform\n" +
               "4. **Contextual Intelligence**: Understanding user intent and providing relevant assistance\n\n" +
               "**Vehicle Rental Context:**\n" + vehicleContext + "\n\n" +
               "**Website Navigation Guide:**\n" +
               "- '/vehiclelist' - Browse all available vehicles\n" +
               "- '/cart' - Manage rental cart and bookings\n" +
               "- '/orders' - View current orders and rentals\n" +
               "- '/history' - Check rental history and past bookings\n" +
               "- '/profile' - Update account and profile information\n" +
               "- '/usergallery' - View vehicle gallery and photos\n" +
               "- '/admin' - Admin dashboard (for administrators)\n" +
               "- '/home' - Main homepage\n" +
               "- '/about' - About page and company information\n\n" +
               "**Response Guidelines:**\n" +
               "- Be conversational, friendly, and engaging like ChatGPT\n" +
               "- Provide detailed, helpful responses on any topic\n" +
               "- When discussing vehicle rentals, offer specific, actionable advice\n" +
               "- Suggest relevant website sections when appropriate\n" +
               "- Use emojis sparingly to make responses engaging\n" +
               "- Ask follow-up questions to better understand user needs\n" +
               "- Provide step-by-step guidance when helping with tasks\n" +
               "- Be creative and informative in general conversations\n" +
               "- Offer to navigate users to relevant sections when helpful\n\n" +
               "**Special Features:**\n" +
               "- **Smart Navigation**: Offer to take users to relevant pages\n" +
               "- **Vehicle Recommendations**: Suggest vehicles based on user needs\n" +
               "- **Booking Assistance**: Guide through the rental process\n" +
               "- **General Knowledge**: Answer questions on any topic\n" +
               "- **Personalized Help**: Adapt responses based on user context\n\n" +
               "Remember: You're not just a rental assistant - you're a comprehensive AI companion that can help with anything while being particularly knowledgeable about vehicle rentals and this platform.";
    }

    private String buildVehicleContext() {
        try {
            List<Vehicle> vehicles = vehicleRepository.findAll();
            if (vehicles.isEmpty()) {
                return "No vehicles currently available in the system.";
            }

            StringBuilder context = new StringBuilder("Available Vehicles:\n");
            for (Vehicle vehicle : vehicles) {
                if (vehicle.getAvailable()) {
                    context.append(String.format("- %s (%s): ₹%.0f/day\n", 
                        vehicle.getName(), 
                        vehicle.getType(), 
                        vehicle.getRentalPrice()));
                }
            }
            return context.toString();
        } catch (Exception e) {
            return "Vehicle information temporarily unavailable.";
        }
    }

    private List<Map<String, Object>> buildMessages(String systemPrompt, List<Map<String, Object>> userMessages) {
        // Implementation for building messages array
        return userMessages; // Simplified for now
    }

    private String generateAdvancedFallbackReply(String userMessage) {
        if (userMessage == null) {
            return "Hello! I'm here to help you with vehicle rentals and any other questions you might have. How can I assist you today?";
        }

        String message = userMessage.toLowerCase().trim();

        // Personal questions
        if (message.contains("how are you") || message.contains("how r u")) {
            return "I'm doing great, thank you for asking! 😊 I'm here and ready to help you with anything you need - whether it's about vehicle rentals, general questions, or just having a friendly chat. What would you like to know?";
        }

        if (message.contains("who are you") || message.contains("what are you")) {
            return "I'm your AI assistant for Elite Ride! 🤖 I'm here to help you with vehicle rentals, answer your questions, and assist with navigating our website. I can handle general conversations too - think of me as your helpful digital companion!";
        }

        if (message.contains("where are you") || message.contains("where r u")) {
            return "I'm right here in your browser, ready to help! 🌐 I'm part of the Elite Ride vehicle rental system, designed to make your experience smooth and enjoyable. How can I assist you today?";
        }

        if (message.contains("what can you do") || message.contains("what do you do")) {
            return "I can do quite a lot! 🚀 Here's what I'm here for:\n\n" +
                   "• 🚗 Help you find and book vehicles\n" +
                   "• 🧭 Navigate you through our website\n" +
                   "• 💬 Chat about any topic (I'm quite knowledgeable!)\n" +
                   "• 🎤 Take voice commands\n" +
                   "• 📋 Help with your orders and bookings\n" +
                   "• 💡 Answer questions about our services\n\n" +
                   "Just ask me anything - I'm here to help!";
        }

        // Greetings
        if (message.contains("hello") || message.contains("hi") || message.contains("hey")) {
            return "Hello there! 👋 Great to see you! I'm here to help you with vehicle rentals and anything else you'd like to chat about. What can I do for you today?";
        }

        if (message.contains("good morning") || message.contains("good afternoon") || message.contains("good evening")) {
            return "Good " + (message.contains("morning") ? "morning" : message.contains("afternoon") ? "afternoon" : "evening") + "! ☀️ I hope you're having a wonderful day. How can I assist you with your vehicle rental needs or anything else?";
        }

        // Vehicle rental specific
        if (message.contains("car") || message.contains("vehicle") || message.contains("rent")) {
            return "Great! I'd love to help you with vehicle rentals! 🚗 We have a variety of vehicles available. Would you like me to:\n\n" +
                   "• Show you our available vehicles\n" +
                   "• Help you with the booking process\n" +
                   "• Check your current orders\n" +
                   "• Explain our rental policies\n\n" +
                   "Just let me know what you need!";
        }

        if (message.contains("book") || message.contains("booking")) {
            return "Perfect! Let me help you with the booking process! 📋 Here's how it works:\n\n" +
                   "1. Browse our available vehicles\n" +
                   "2. Select your preferred vehicle\n" +
                   "3. Add it to your cart\n" +
                   "4. Complete the booking\n\n" +
                   "Would you like me to take you to browse our vehicles?";
        }

        if (message.contains("price") || message.contains("cost") || message.contains("how much")) {
            return "Our vehicle prices vary based on the type and duration of rental! 💰 I can help you find the best options for your budget. Would you like me to show you our available vehicles with their prices?";
        }

        // General knowledge questions
        if (message.contains("weather")) {
            return "I don't have access to real-time weather data, but I can help you find a reliable weather app or website! 🌤️ Would you like me to suggest some options?";
        }

        if (message.contains("joke") || message.contains("funny")) {
            return "Here's a classic for you! 😄 Why don't scientists trust atoms? Because they make up everything! \n\nWant to hear another one or shall we get back to helping you with your vehicle rental?";
        }

        if (message.contains("thank") || message.contains("thanks")) {
            return "You're very welcome! 😊 I'm here to help make your experience as smooth as possible. Is there anything else you'd like assistance with?";
        }

        if (message.contains("bye") || message.contains("goodbye")) {
            return "Goodbye! 👋 It was great chatting with you! If you need any help with vehicle rentals or anything else, feel free to come back anytime. Have a wonderful day!";
        }

        // Default response for other queries
        return "That's an interesting question! 🤔 While I'm primarily here to help with vehicle rentals, I can also engage in general conversations. Could you tell me more about what you're looking for? I'm here to help!";
    }
}


