import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';

import { AppComponent } from './app.component';
import { ChatPanelComponent } from './components/chat-panel.component';
import { DocumentListComponent } from './components/document-list.component';
import { DocumentUploaderComponent } from './components/document-uploader.component';


@NgModule({
  declarations: [
    AppComponent,
    DocumentUploaderComponent,
    DocumentListComponent,
    ChatPanelComponent,
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    FormsModule,
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}
