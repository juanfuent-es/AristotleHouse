// The new site (docs/ARISTOTLE_HOUSE_CONTRACT.md): Turbo, GSAP and the Stimulus
// controllers of section 8 and 15. Every page reads and works without this file;
// Three.js and dat.GUI load only on the pages that draw heat.
import '@hotwired/turbo'
import { Application } from '@hotwired/stimulus'
import BustController from '../controllers/bust_controller'
import ColonnadeController from '../controllers/colonnade_controller'
import CountUpController from '../controllers/count_up_controller'
import EntranceController from '../controllers/entrance_controller'
import FilmController from '../controllers/film_controller'
import GlowController from '../controllers/glow_controller'
import HeaderController from '../controllers/header_controller'
import HeatController from '../controllers/heat_controller'
import InViewController from '../controllers/in_view_controller'
import LabController from '../controllers/lab_controller'
import LettersController from '../controllers/letters_controller'
import MenuController from '../controllers/menu_controller'
import RevealController from '../controllers/reveal_controller'
import SceneController from '../controllers/scene_controller'
import SmoothScrollController from '../controllers/smooth_scroll_controller'
import SplitController from '../controllers/split_controller'
import StepsController from '../controllers/steps_controller'
import SweepController from '../controllers/sweep_controller'
import ThemePreviewController from '../controllers/theme_preview_controller'

const application = Application.start()
application.register('bust', BustController)
application.register('colonnade', ColonnadeController)
application.register('count-up', CountUpController)
application.register('entrance', EntranceController)
application.register('film', FilmController)
application.register('glow', GlowController)
application.register('header', HeaderController)
application.register('heat', HeatController)
application.register('in-view', InViewController)
application.register('lab', LabController)
application.register('letters', LettersController)
application.register('menu', MenuController)
application.register('reveal', RevealController)
application.register('scene', SceneController)
application.register('smooth-scroll', SmoothScrollController)
application.register('split', SplitController)
application.register('steps', StepsController)
application.register('sweep', SweepController)
application.register('theme-preview', ThemePreviewController)
