module Form exposing (Model, Msg(..), init, main, update, view)

import Browser
import Html exposing (Html, button, div, h1, input, label, option, p, select, span, text)
import Html.Attributes exposing (checked, class, disabled, type_, value)
import Html.Events exposing (onCheck, onClick, onInput)


main : Program () Model Msg
main =
    Browser.sandbox { init = init, update = update, view = view }



-- MODEL: what the app remembers


type alias Model =
    { name : String
    , newsletter : Bool
    , frequency : String
    , errors : List String
    , signedUp : Bool
    }


init : Model
init =
    -- Check the empty form once, so the button starts disabled.
    validate
        { name = ""
        , newsletter = False
        , frequency = ""
        , errors = []
        , signedUp = False
        }



-- UPDATE: what happens after typing or a click


type Msg
    = NameChanged String
    | NewsletterChanged Bool
    | FrequencyChanged String
    | SignUp


update : Msg -> Model -> Model
update msg model =
    case msg of
        NameChanged name ->
            validate { model | name = name }

        NewsletterChanged newsletter ->
            validate { model | newsletter = newsletter }

        FrequencyChanged frequency ->
            validate { model | frequency = frequency }

        SignUp ->
            { model | signedUp = True }



-- CHECK: what is still missing; you can sign up only when errors is empty


validate : Model -> Model
validate model =
    let
        nameErrors =
            if model.name == "" then
                [ "Name is required" ]

            else
                []

        frequencyErrors =
            if model.frequency == "" then -- @bug
                [ "Choose how often we should write" ]

            else
                []
    in
    { model | errors = nameErrors ++ frequencyErrors }



-- VIEW: what is on the screen


view : Model -> Html Msg
view model =
    div [ class "app" ]
        [ h1 [] [ text "Sign up" ]
        , if model.signedUp then
            div [ class "card" ] [ p [ class "ok" ] [ text "You are signed up." ] ]

          else
            viewForm model
        ]


viewForm : Model -> Html Msg
viewForm model =
    div [ class "card" ]
        [ label [ class "field" ]
            [ span [] [ text "Name" ]
            , input [ value model.name, onInput NameChanged ] []
            ]
        , label [ class "row" ]
            [ input [ type_ "checkbox", checked model.newsletter, onCheck NewsletterChanged ] []
            , text "Send me the newsletter"
            ]

        -- "How often?" is shown only with the newsletter
        , if model.newsletter then
            viewFrequency model.frequency

          else
            text ""

        -- The button works only when there are no errors
        , button [ class "btn", disabled (model.errors /= []), onClick SignUp ] [ text "Sign up" ]
        ]


viewFrequency : String -> Html Msg
viewFrequency frequency =
    label [ class "field" ]
        [ span [] [ text "How often?" ]
        , select [ value frequency, onInput FrequencyChanged ]
            [ option [ value "" ] [ text "Choose…" ]
            , option [ value "weekly" ] [ text "Weekly" ]
            , option [ value "monthly" ] [ text "Monthly" ]
            ]
        ]
