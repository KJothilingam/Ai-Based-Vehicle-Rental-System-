import { Component } from '@angular/core';
import { RouterModule, RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { FooterComponent } from "./Main_App/footer/footer.component";
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from './service/auth.service';
import { ChatbotComponent } from './Pages/chatbot/chatbot.component';
import { ToastContainerComponent } from './components/toast-container/toast-container.component';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone:true,
  imports: [
    RouterOutlet,
    RouterModule,
    CommonModule,
    FormsModule,
    FooterComponent,
    ChatbotComponent,
    ToastContainerComponent,
],
    templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Angular_UI';
  showFooter = true;

constructor(public authService: AuthService, private router: Router){
  console.log("constructor");
  
  // Subscribe to route changes to hide footer on login page
  this.router.events
    .pipe(filter(event => event instanceof NavigationEnd))
    .subscribe((event: NavigationEnd) => {
      this.showFooter = event.url !== '' && event.url !== '/';
    });
}
// constructor() {}

ngOnInit(){
  console.log("ngoninit");
  // this.changeTitle();
}
isSignUpMode = false;
user = { name: '', email: '', password: '' };

toggleForm(signUp: boolean) {
  this.isSignUpMode = signUp;
}

onSubmit(action: string) {
  console.log(`${action.toUpperCase()} form submitted:`, this.user);
}

}
