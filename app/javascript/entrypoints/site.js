// The new site (docs/ARISTOTLE_HOUSE_CONTRACT.md): Turbo and the Stimulus
// controllers of section 8. Every page reads and works without this file.
import '@hotwired/turbo'
import { Application } from '@hotwired/stimulus'
import CountUpController from '../controllers/count_up_controller'
import HeaderController from '../controllers/header_controller'
import InViewController from '../controllers/in_view_controller'
import MenuController from '../controllers/menu_controller'
import RevealController from '../controllers/reveal_controller'
import ThemePreviewController from '../controllers/theme_preview_controller'

const application = Application.start()
application.register('count-up', CountUpController)
application.register('header', HeaderController)
application.register('in-view', InViewController)
application.register('menu', MenuController)
application.register('reveal', RevealController)
application.register('theme-preview', ThemePreviewController)
