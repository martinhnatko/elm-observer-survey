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
    , email : String
    , newsletter : Bool
    , frequency : String
    , errors : List String
    , submitted : Bool
    }


init : Model
init =
    validate
        { name = ""
        , email = ""
        , newsletter = False
        , frequency = ""
        , errors = []
        , submitted = False
        }



-- UPDATE: what happens after typing or a click


type Msg
    = NameChanged String
    | EmailChanged String
    | NewsletterChanged Bool
    | FrequencyChanged String
    | SignUp


update : Msg -> Model -> Model
update msg model =
    case msg of
        NameChanged name ->
            validate { model | name = name }

        EmailChanged email ->
            validate { model | email = email }

        NewsletterChanged newsletter ->
            validate { model | newsletter = newsletter }

        FrequencyChanged frequency ->
            validate { model | frequency = frequency }

        SignUp ->
            { model | submitted = True }



-- VALIDATION: the form can be sent only when errors is empty


validate : Model -> Model
validate model =
    { model
        | errors =
            errorIf (model.name == "") "Name is required"
                ++ errorIf (not (String.contains "@" model.email)) "E-mail must contain @"
                ++ errorIf (model.frequency == "") "Choose how often we should write" -- @bug
    }


errorIf : Bool -> String -> List String
errorIf isWrong message =
    if isWrong then
        [ message ]

    else
        []



-- VIEW: what is on the screen


view : Model -> Html Msg
view model =
    div [ class "app" ]
        [ h1 [] [ text "Sign up" ]
        , if model.submitted then
            div [ class "card" ] [ p [ class "ok" ] [ text "You are signed up." ] ]

          else
            viewForm model
        ]


viewForm : Model -> Html Msg
viewForm model =
    let
        canSignUp =
            List.isEmpty model.errors
    in
    div [ class "card" ]
        [ label [ class "field" ]
            [ span [] [ text "Name" ]
            , input [ value model.name, onInput NameChanged ] []
            ]
        , label [ class "field" ]
            [ span [] [ text "E-mail" ]
            , input [ value model.email, onInput EmailChanged ] []
            ]
        , label [ class "row" ]
            [ input [ type_ "checkbox", checked model.newsletter, onCheck NewsletterChanged ] []
            , text "Send me the newsletter"
            ]
        , if model.newsletter then
            viewFrequency model.frequency

          else
            text ""
        , button [ class "btn", disabled (not canSignUp), onClick SignUp ] [ text "Sign up" ]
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
